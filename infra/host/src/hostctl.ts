// Host helper for the API host, bundled into app/hostctl.js and run by the shipped Bun binary from systemd units:
//   hostctl fetch-secrets --out /run/shrincs/api-secrets.env   (shrincs-api.service ExecStartPre)
//   hostctl snapshot                                          (shrincs-snapshot.service, every 15 min)
//   hostctl export                                            (shrincs-export.service, every 15 min)
// Configuration comes from /etc/shrincs/api.env (see infra/host/README.md).
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, join } from "node:path";
import { zstdCompressSync } from "node:zlib";
import { defaultConfig, makeCtx } from "../../../api/src/context.ts";
import type { GitHubClient } from "../../../api/src/github.ts";
import { openDb } from "../../../api/src/db.ts";
import { exportData, type ManifestFile } from "../../../api/src/snapshot.ts";
import { systemClock } from "../../../api/src/util.ts";
import { getCredentials, getSecretValue, realFetch, s3Put, type AwsCtx, type Fetch } from "./aws.ts";
import { REQUIRED_SECRETS, parseSecretArns, renderSecretsEnv } from "./envfile.ts";

type Env = Record<string, string | undefined>;

function req(env: Env, k: string): string {
  const v = env[k];
  if (!v) throw new Error(`missing ${k} in the environment (/etc/shrincs/api.env)`);
  return v;
}

async function aws(env: Env, f: Fetch): Promise<AwsCtx> {
  return { fetch: f, region: req(env, "AWS_REGION"), credentials: await getCredentials(f, env) };
}

// ---- secrets -------------------------------------------------------------------------------------------

export type Sleep = (ms: number) => Promise<void>;
const realSleep: Sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Backoff before attempt n+1 (n >= 1): 2 s, 4 s, 8 s, ... capped at 30 s. */
export const secretsBackoffMs = (n: number): number => Math.min(30_000, 2_000 * 2 ** (n - 1));

export async function fetchSecrets(env: Env, f: Fetch, out: string, sleep: Sleep = realSleep, log: (s: string) => void = (s) => console.error(s)): Promise<string[]> {
  const pairs = parseSecretArns(env.SECRET_ARNS);
  const names = pairs.map(([n]) => n);
  const missing = REQUIRED_SECRETS.filter((r) => !names.includes(r));
  if (missing.length) throw new Error(`SECRET_ARNS lacks ${missing.join(", ")}`);
  if (!out.startsWith("/run/") && !out.startsWith("/dev/shm/") && env.SHRINCS_ALLOW_DISK_SECRETS !== "1") {
    throw new Error(`refusing to write secrets outside tmpfs (/run, /dev/shm): ${out}`);
  }
  // On first boot the egress proxy (or IMDS credentials) may not be ready yet: retry with backoff.
  const attempts = Number(env.SECRETS_FETCH_ATTEMPTS ?? 8);
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 20) throw new Error("SECRETS_FETCH_ATTEMPTS must be 1..20");
  let values: [string, string][] = [];
  for (let n = 1; ; n++) {
    try {
      const a = await aws(env, f);
      values = [];
      for (const [name, arn] of pairs) values.push([name, (await getSecretValue(a, arn)).trim()]);
      break;
    } catch (e) {
      if (n >= attempts) throw new Error(`fetch-secrets failed after ${n} attempts: ${(e as Error).message}`);
      log(`hostctl: fetch-secrets attempt ${n}/${attempts} failed (${(e as Error).message}); retrying in ${secretsBackoffMs(n) / 1000}s`);
      await sleep(secretsBackoffMs(n));
    }
  }
  const text = renderSecretsEnv(values);
  mkdirSync(dirname(out), { recursive: true, mode: 0o700 });
  const tmp = `${out}.tmp`;
  writeFileSync(tmp, text, { mode: 0o600 });
  renameSync(tmp, out);
  return names;
}

// ---- snapshot ------------------------------------------------------------------------------------------

export function snapshotKey(now: Date): string {
  const iso = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return `backups/web-snapshots/${iso.slice(0, 4)}/${iso.slice(4, 6)}/${iso.slice(6, 8)}/api-${iso}.sqlite.zst`;
}

/** Retain-until for the Governance lock: lockDays plus one hour of margin over the bucket policy minimum. */
export function retainUntil(now: Date, lockDays: number): Date {
  return new Date(now.getTime() + lockDays * 86_400_000 + 3_600_000);
}

const SAFE_PATH = /^\/[A-Za-z0-9._/-]+$/;

/** `VACUUM INTO` an atomic copy, check it, return the zstd-compressed bytes. */
export function makeSnapshot(dbPath: string, tmpPath: string): Buffer {
  if (!SAFE_PATH.test(tmpPath)) throw new Error(`unsafe snapshot path ${tmpPath}`);
  rmSync(tmpPath, { force: true });
  mkdirSync(dirname(tmpPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  try {
    db.exec("PRAGMA busy_timeout = 5000");
    db.exec(`VACUUM INTO '${tmpPath}'`);
  } finally {
    db.close();
  }
  try {
    const check = new DatabaseSync(tmpPath, { readOnly: true });
    try {
      const r = check.prepare("PRAGMA integrity_check").get() as Record<string, unknown> | undefined;
      if (!r || Object.values(r)[0] !== "ok") throw new Error(`snapshot integrity_check failed: ${JSON.stringify(r)}`);
    } finally {
      check.close();
    }
    return zstdCompressSync(readFileSync(tmpPath));
  } finally {
    rmSync(tmpPath, { force: true });
  }
}

export async function snapshot(env: Env, f: Fetch, now = new Date()): Promise<string> {
  const dbPath = req(env, "DB_PATH");
  const bucket = req(env, "BACKUP_BUCKET");
  const lockDays = Number(env.SNAPSHOT_LOCK_DAYS ?? 30);
  if (!Number.isInteger(lockDays) || lockDays < 1) throw new Error("SNAPSHOT_LOCK_DAYS must be a positive integer");
  const body = makeSnapshot(dbPath, join(dirname(dbPath), "tmp", `snapshot-${now.getTime()}.sqlite`));
  const key = snapshotKey(now);
  await s3Put(await aws(env, f), bucket, key, body, {
    contentType: "application/zstd", lock: { mode: "GOVERNANCE", retainUntil: retainUntil(now, lockDays) }, ifNoneMatch: true,
  });
  return `s3://${bucket}/${key}`;
}

// ---- data export ---------------------------------------------------------------------------------------

/** Content-addressed files not uploaded yet (the manifest itself is always uploaded last). */
export function planUploads(files: ManifestFile[], uploaded: Set<string>): ManifestFile[] {
  return files.filter((f) => !uploaded.has(f.path));
}

export function exportCtx(env: Env) {
  const contentRoot = req(env, "CONTENT_ROOT");
  const project = JSON.parse(readFileSync(join(contentRoot, "config", "project.json"), "utf8")) as { siteOrigin: string; apiBase: string; protocolVersion: string; contentRepo: string; minisignPubkey?: string | null };
  const siteOrigin = env.SITE_ORIGIN ?? project.siteOrigin;
  const config = defaultConfig({
    siteOrigin,
    apiBase: env.API_BASE ?? `${siteOrigin}/api/v1`,
    protocolVersion: env.PROTOCOL_VERSION ?? project.protocolVersion,
    contentRepo: env.CONTENT_REPO ?? project.contentRepo,
    jobQuotaPerDay: Number(env.JOB_QUOTA_PER_DAY ?? 5),
    minisignPubkey: env.MINISIGN_PUBKEY ?? project.minisignPubkey ?? null,
  });
  // Export only reads; GitHub and secrets are never used on this path.
  const unused = "export-does-not-use-secrets";
  return makeCtx({
    db: openDb(req(env, "DB_PATH")), clock: systemClock, github: {} as GitHubClient, repoRoot: contentRoot, config,
    secrets: { internalHmacKey: unused, addressHashKey: unused, botRequestKey: unused },
  });
}

export async function exportAndUpload(env: Env, f: Fetch): Promise<{ uploaded: number; manifest: string }> {
  const dir = env.EXPORT_DIR ?? "/var/lib/shrincs/export";
  const bucket = req(env, "SITE_BUCKET");
  const ctx = exportCtx(env);
  let files: ManifestFile[];
  try {
    files = exportData(ctx, dir).files;
  } finally {
    ctx.db.close();
  }
  const statePath = join(dir, ".uploaded.json");
  const uploaded = new Set<string>(existsSync(statePath) ? (JSON.parse(readFileSync(statePath, "utf8")) as string[]) : []);
  const a = await aws(env, f);
  const todo = planUploads(files, uploaded);
  for (const file of todo) {
    await s3Put(a, bucket, `data/${file.path}`, readFileSync(join(dir, file.path)), { contentType: "application/json", cacheControl: "public, max-age=31536000, immutable" });
    uploaded.add(file.path);
    writeFileSync(statePath, JSON.stringify([...uploaded].sort()));
  }
  await s3Put(a, bucket, "data/api-manifest.json", readFileSync(join(dir, "api-manifest.json")), { contentType: "application/json", cacheControl: "public, max-age=60" });
  // Keep only what the current manifest references locally (old status/tasks segments accumulate otherwise).
  const keep = new Set(files.map((x) => x.path));
  for (const n of readdirSync(join(dir, "api"))) if (!keep.has(`api/${n}`)) rmSync(join(dir, "api", n), { force: true });
  writeFileSync(statePath, JSON.stringify([...uploaded].filter((p) => keep.has(p)).sort()));
  return { uploaded: todo.length, manifest: `s3://${bucket}/data/api-manifest.json` };
}

// ---- CLI -----------------------------------------------------------------------------------------------

export async function main(argv: string[], env: Env = process.env): Promise<void> {
  const f = realFetch(env);
  const [cmd, ...rest] = argv;
  switch (cmd) {
    case "fetch-secrets": {
      const i = rest.indexOf("--out");
      const out = i >= 0 ? rest[i + 1] : "/run/shrincs/api-secrets.env";
      if (!out) throw new Error("--out needs a path");
      const names = await fetchSecrets(env, f, out);
      console.log(`wrote ${names.length} secrets (${names.join(", ")}) to ${out}`);
      return;
    }
    case "snapshot":
      console.log(`snapshot uploaded to ${await snapshot(env, f)}`);
      return;
    case "export": {
      const r = await exportAndUpload(env, f);
      console.log(`export: ${r.uploaded} new files, manifest ${r.manifest}`);
      return;
    }
    default:
      throw new Error("usage: hostctl fetch-secrets [--out <path>] | snapshot | export");
  }
}

if (process.argv[1] && /hostctl\.(js|ts)$/.test(process.argv[1])) {
  main(process.argv.slice(2)).catch((e: unknown) => {
    console.error(`hostctl: ${(e as Error).message}`);
    process.exit(1);
  });
}
