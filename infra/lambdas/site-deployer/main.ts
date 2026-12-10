// Lambda entrypoint for `site-deployer` (Node 22, ESM; 03 §2.3 A, T-25, ADRs 5050/5051).
// Invoked asynchronously by webhook-ingest after a successful site.yml run on main (payload: a NormalizedEvent,
// used only for logging), by a schedule, or by hand; every invocation simply deploys `site-current` if it is new.
// GitHub: an installation token from `broker-deployer` (BROKER_FUNCTION_NAME, contents:read). S3: the site prefix
// only. CloudFront: invalidations only. Reserved concurrency 1; state.json is also written with If-Match.
import { CloudFrontCdn } from "../lib/aws/cloudfront.ts";
import { LambdaInvoker } from "../lib/aws/lambda.ts";
import { S3ObjectStore } from "../lib/aws/s3.ts";
import { AnonymousTokenSource, BrokerTokenSource } from "../lib/broker-client.ts";
import { DEFAULT_REPO, intEnv, makeLogger, readEnv, type Logger } from "../lib/env.ts";
import { GitHubClient } from "../lib/github.ts";
import type { Cdn, FetchLike, FunctionInvoker, Sleep, TokenSource, VersionedObjectStore } from "../lib/ports.ts";
import { loadTrustedRoots, type LoadedRoots, type TrustedRoot } from "./attestation.ts";
import { deploy, validatePrefix, type CdnPort, type DeployConfig, type DeployResult, type GithubPort, type StorePort } from "./handler.ts";
// Imported (not read from disk) so `bun build` inlines it into index.mjs.
import trustedRootsFile from "./trusted-roots.json" with { type: "json" };

export const REQUIRED_ENV = ["SITE_BUCKET", "DISTRIBUTION_ID", "CONTENT_REPO", "BROKER_FUNCTION_NAME", "AWS_REGION"] as const;
export const OPTIONAL_ENV = ["SITE_PREFIX", "RELEASE_TAG", "WORKFLOW_PATH", "GITHUB_API_BASE", "GITHUB_CALL_BUDGET"] as const;
/** Defaults for CONTENT_REPO and the optional names. */
export const DEFAULTS = {
  CONTENT_REPO: DEFAULT_REPO,
  SITE_PREFIX: "site/",
  RELEASE_TAG: "site-current",
  WORKFLOW_PATH: ".github/workflows/site.yml",
} as const;

export interface SiteDeployerConfig extends DeployConfig {
  bucket: string;
  distributionId: string;
  brokerFunctionName: string;
  region: string;
  githubApiBase?: string;
  callBudget: number;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): SiteDeployerConfig {
  const e = readEnv(REQUIRED_ENV, OPTIONAL_ENV, { ...env, CONTENT_REPO: env.CONTENT_REPO || DEFAULTS.CONTENT_REPO });
  const workflowPath = e.WORKFLOW_PATH ?? DEFAULTS.WORKFLOW_PATH;
  if (!/^\.github\/workflows\/[A-Za-z0-9_.-]+\.ya?ml$/.test(workflowPath)) throw new Error("site-deployer: WORKFLOW_PATH must be .github/workflows/<file>.yml");
  return {
    bucket: e.SITE_BUCKET,
    distributionId: e.DISTRIBUTION_ID,
    brokerFunctionName: e.BROKER_FUNCTION_NAME,
    region: e.AWS_REGION,
    repo: e.CONTENT_REPO,
    sitePrefix: validatePrefix(e.SITE_PREFIX ?? DEFAULTS.SITE_PREFIX),
    releaseTag: e.RELEASE_TAG ?? DEFAULTS.RELEASE_TAG,
    workflowPath,
    githubApiBase: e.GITHUB_API_BASE,
    // Release lookup + 3 downloads (+ redirects) + compare, with room for retries.
    callBudget: intEnv(e.GITHUB_CALL_BUDGET, 30, 5, 200),
  };
}

/**
 * Pinned Sigstore trust roots, bundled into the zip. The owner fills `trusted-roots.json` from
 * `gh attestation trusted-root` (ADR 5050); with no certificate authority pinned every deploy is rejected.
 */
export function loadBundledRoots(file: { roots?: unknown[] } = trustedRootsFile as { roots?: unknown[] }): LoadedRoots {
  return loadTrustedRoots((file.roots ?? []) as TrustedRoot[]);
}

// ---------------------------------------------------------------- adapters from lib to the handler's ports

/** Read a stream into memory, refusing more than `maxBytes`. */
export async function readCapped(body: ReadableStream<Uint8Array>, declared: number | undefined, maxBytes: number): Promise<Uint8Array> {
  if (declared !== undefined && declared > maxBytes) {
    await body.cancel().catch(() => {});
    throw new Error(`download: ${declared} bytes exceeds the ${maxBytes}-byte cap`);
  }
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new Error(`download: more than the ${maxBytes}-byte cap`);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, total);
}

export function githubPort(gh: GitHubClient): GithubPort {
  return {
    async getRelease(tag) {
      const r = await gh.getReleaseByTag(tag);
      if (!r || r.draft) return undefined;
      return { assets: r.assets.map((a) => ({ id: a.id, name: a.name, size: a.size })) };
    },
    async downloadAsset(asset, maxBytes) {
      if (asset.size > maxBytes) throw new Error(`download: ${asset.name} is ${asset.size} bytes, cap ${maxBytes}`);
      const d = await gh.downloadReleaseAsset(asset.id);
      return readCapped(d.body, d.length, maxBytes);
    },
    async compare(base, head) {
      const s = (await gh.compareCommits(base, head)).status;
      if (s === "ahead" || s === "behind" || s === "identical" || s === "diverged") return s;
      throw new Error(`github: unexpected compare status ${JSON.stringify(s)}`);
    },
  };
}

export function storePort(store: VersionedObjectStore, bucket: string): StorePort {
  return {
    get: (key) => store.getVersioned(bucket, key),
    async putState(key, body, ifMatch) {
      const ok = ifMatch === undefined ? await store.putIfAbsent(bucket, key, body, { contentType: "application/json" }) : await store.putIfMatch(bucket, key, body, ifMatch, { contentType: "application/json", cacheControl: "no-cache" });
      // Another deploy wrote the state in between: fail loudly; the next run starts from the new state.
      if (!ok) throw new Error(`site-deployer: ${key} changed during the deploy (concurrent run?)`);
    },
    list: async (prefix) => (await store.list(bucket, prefix, 100_000)).map((o) => o.key),
    put: (o) => store.put(bucket, o.key, Buffer.from(o.body), { contentType: o.contentType, cacheControl: o.cacheControl }),
    async delete(keys) {
      for (const k of keys) await store.delete(bucket, k);
    },
  };
}

export function cdnPort(cdn: Cdn, distributionId: string): CdnPort {
  return { invalidate: async (paths, ref) => void (await cdn.invalidate(distributionId, paths, ref)) };
}

// ---------------------------------------------------------------- handler

export interface SiteDeployerPorts {
  invoker: FunctionInvoker;
  store: VersionedObjectStore;
  cdn: Cdn;
  /** Override the broker token source (tests). */
  tokens?: TokenSource;
  fetch?: FetchLike;
  sleep?: Sleep;
  roots?: LoadedRoots;
  logger?: Logger;
  now?: () => Date;
}

export function makeSiteDeployer(cfg: SiteDeployerConfig, ports: SiteDeployerPorts) {
  const log = ports.logger ?? makeLogger({ fn: "site-deployer" });
  // BROKER_FUNCTION_NAME=none after the public flip (enable_prelaunch_brokers = false): read the public repo anonymously.
  const tokens = ports.tokens ?? (cfg.brokerFunctionName === "none" ? new AnonymousTokenSource() : new BrokerTokenSource(ports.invoker, cfg.brokerFunctionName));
  const roots = ports.roots ?? loadBundledRoots();
  const store = storePort(ports.store, cfg.bucket);
  const cdn = cdnPort(ports.cdn, cfg.distributionId);
  return async (event?: unknown): Promise<DeployResult> => {
    const delivery = typeof (event as { delivery?: unknown } | null)?.delivery === "string" ? (event as { delivery: string }).delivery : undefined;
    const gh = new GitHubClient({ tokens, repo: cfg.repo, baseUrl: cfg.githubApiBase, fetch: ports.fetch, sleep: ports.sleep, budget: cfg.callBudget });
    const result = await deploy(cfg, { github: githubPort(gh), store, cdn, roots, log: (msg, fields) => log.info(`site-deployer.${msg.replace(/\s+/g, "-")}`, { delivery, ...fields }) }, ports.now);
    // Rejections are returned, not thrown: an async retry would fail the same way. The log line feeds the alarm.
    if (result.outcome === "rejected") log.warn("site-deployer.rejected", { delivery, code: result.code, reason: result.reason });
    return result;
  };
}

let h: ReturnType<typeof makeSiteDeployer> | undefined;
export async function handler(event?: unknown): Promise<DeployResult> {
  h ??= makeSiteDeployer(loadConfig(), { invoker: new LambdaInvoker(), store: new S3ObjectStore(), cdn: new CloudFrontCdn() });
  return h(event);
}
