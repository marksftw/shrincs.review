// Production entry point: `bun api/src/server.ts`. Configuration via environment (see api/README.md).
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createApp } from "./app.ts";
import { defaultConfig } from "./context.ts";
import { openDb } from "./db.ts";
import { HttpGitHubClient } from "./github.ts";
import { exportData } from "./snapshot.ts";
import { systemClock } from "./util.ts";

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`missing required environment variable ${name}`);
  return v;
}

const repoRoot = resolve(process.env.CONTENT_ROOT ?? join(import.meta.dirname, "..", ".."));
const project = JSON.parse(readFileSync(join(repoRoot, "config", "project.json"), "utf8")) as { siteOrigin: string; apiBase: string; protocolVersion: string; contentRepo: string };
const siteOrigin = process.env.SITE_ORIGIN ?? project.siteOrigin;
const config = defaultConfig({
  siteOrigin,
  apiBase: process.env.API_BASE ?? project.apiBase,
  protocolVersion: process.env.PROTOCOL_VERSION ?? project.protocolVersion,
  contentRepo: process.env.CONTENT_REPO ?? project.contentRepo,
  jobQuotaPerDay: Number(process.env.JOB_QUOTA_PER_DAY ?? 10),
  minisignPubkey: process.env.MINISIGN_PUBKEY ?? null,
});

const db = openDb(process.env.DATABASE_PATH ?? join(repoRoot, "api", "data", "api.sqlite"));
const github = new HttpGitHubClient(need("GITHUB_CLIENT_ID"), need("GITHUB_CLIENT_SECRET"), `${siteOrigin}/auth/github/callback`, process.env.GITHUB_APP_READ_TOKEN ?? null);
const { app, sweep, ctx } = createApp({
  db,
  clock: systemClock,
  github,
  repoRoot,
  config,
  secrets: { internalHmacKey: need("INTERNAL_HMAC_KEY"), addressHashKey: need("ADDRESS_HASH_KEY"), botRequestKey: need("BOT_REQUEST_KEY") },
});

setInterval(() => sweep(), 30_000);
const exportDir = process.env.EXPORT_DIR;
if (exportDir) setInterval(() => exportData(ctx, exportDir), 15 * 60_000);

const port = Number(process.env.PORT ?? 8787);
Bun.serve({ port, hostname: process.env.HOST ?? "127.0.0.1", fetch: app.fetch, maxRequestBodySize: 512 * 1024 });
console.log(`task api listening on ${port}`);

declare const Bun: { serve(o: { port: number; hostname: string; fetch: (r: Request) => Response | Promise<Response>; maxRequestBodySize: number }): unknown };
