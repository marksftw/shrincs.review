// Lambda entrypoint for `reconciler` (Node 22, ESM; reserved concurrency 1, every 15 minutes).
// Hook deliveries: `broker-reconciler` (BROKER_MODE=reconciler) runs the App-JWT calls and returns results only.
// Lease-unverified re-sync needs an installation token that can list issues; `broker-reconciler` cannot mint one,
// so it uses the optional RESYNC_BROKER_FUNCTION_NAME and is skipped (logged) when that is unset (ADR 5035).
import { LambdaInvoker } from "../lib/aws/lambda.ts";
import { S3ObjectStore } from "../lib/aws/s3.ts";
import { CachedSecretStore } from "../lib/aws/secrets.ts";
import { BrokerTokenSource } from "../lib/broker-client.ts";
import { DEFAULT_REPO, makeLogger, readEnv, type Logger } from "../lib/env.ts";
import { GitHubClient } from "../lib/github.ts";
import type { FetchLike, FunctionInvoker, ObjectStore, SecretStore, TokenSource } from "../lib/ports.ts";
import { TaskApiClient } from "../lib/task-api.ts";
import { reconcile } from "./handler.ts";
import type { HookDelivery, ReconcilerDeps } from "./ports.ts";

export const REQUIRED_ENV = [
  "AWS_REGION",
  "CONTENT_REPO",
  "TASK_API_BASE",
  "INTERNAL_HMAC_SECRET_ARN",
  "BROKER_FUNCTION_NAME", // broker-reconciler (BROKER_MODE=reconciler)
  "HYGIENE_FUNCTION_NAME",
  "CHECKPOINT_BUCKET",
] as const;
export const OPTIONAL_ENV = ["RESYNC_BROKER_FUNCTION_NAME", "GITHUB_API_BASE", "CHECKPOINT_KEY"] as const;

export function configFromEnv(env: Record<string, string | undefined>): ReconcilerDeps["config"] & { checkpointKey: string } {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`reconciler: missing env ${missing.join(", ")}`);
  const int = (k: string, d: number) => {
    const n = Number(env[k] ?? d);
    if (!Number.isInteger(n) || n < 1) throw new Error(`reconciler: ${k} must be a positive integer`);
    return n;
  };
  return {
    lookbackHours: int("LOOKBACK_HOURS", 24), maxRedeliveriesPerRun: int("MAX_REDELIVERIES_PER_RUN", 50), maxPages: int("MAX_PAGES", 10),
    maxResyncPerRun: int("MAX_RESYNC_PER_RUN", 20), pageSize: int("PAGE_SIZE", 100), checkpointKey: env.CHECKPOINT_KEY ?? "reconciler/checkpoint.json",
  };
}

export interface ReconcilerPorts {
  secrets: SecretStore;
  invoker: FunctionInvoker;
  store: ObjectStore;
  /** Token for the re-sync issue listing (tests); otherwise from RESYNC_BROKER_FUNCTION_NAME. */
  resyncTokens?: TokenSource;
  fetch?: FetchLike;
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  logger?: Logger;
}

interface BrokerDeliveries {
  deliveries: HookDelivery[];
  truncated: boolean;
}

export function makeReconcilerHandler(env: Record<string, string | undefined>, ports: ReconcilerPorts) {
  const e = readEnv(REQUIRED_ENV, OPTIONAL_ENV, { ...env, CONTENT_REPO: env.CONTENT_REPO ?? DEFAULT_REPO });
  const config = configFromEnv({ ...env, CONTENT_REPO: e.CONTENT_REPO });
  const log = ports.logger ?? makeLogger({ fn: "reconciler" });
  const now = ports.now ?? (() => new Date());
  const api = new TaskApiClient({ base: e.TASK_API_BASE, secret: () => ports.secrets.getString(e.INTERNAL_HMAC_SECRET_ARN), fetch: ports.fetch, sleep: ports.sleep, now, retries: 0 });
  const resyncTokens = ports.resyncTokens ?? (e.RESYNC_BROKER_FUNCTION_NAME ? new BrokerTokenSource(ports.invoker, e.RESYNC_BROKER_FUNCTION_NAME) : undefined);

  return async () => {
    const t = now();
    const since = new Date(t.getTime() - config.lookbackHours * 3_600_000).toISOString();
    const gh = resyncTokens ? new GitHubClient({ tokens: resyncTokens, repo: e.CONTENT_REPO, baseUrl: e.GITHUB_API_BASE, fetch: ports.fetch, sleep: ports.sleep, budget: 10 }) : undefined;
    if (!gh) log.warn("reconciler.resync-disabled", { reason: "RESYNC_BROKER_FUNCTION_NAME unset" });
    const deps: ReconcilerDeps = {
      config,
      broker: {
        // The broker pages internally (≤ 5 pages, stops at `since`); one call returns the whole window.
        listHookDeliveries: async (q) => {
          if (q.cursor) return { deliveries: [] };
          const r = await ports.invoker.invoke<BrokerDeliveries>(e.BROKER_FUNCTION_NAME, { action: "list-deliveries", since, max_pages: Math.min(5, config.maxPages) });
          return { deliveries: r.deliveries ?? [] };
        },
        redeliverHookDelivery: async (id) => {
          const r = await ports.invoker.invoke<{ results: { id: number; ok: boolean; status?: number }[] }>(e.BROKER_FUNCTION_NAME, { action: "redeliver", ids: [id] });
          if (!r.results?.[0]?.ok) throw new Error(`reconciler: redelivery of ${id} failed (${r.results?.[0]?.status ?? "no result"})`);
        },
        listIssues: async (q) => {
          if (!gh) return [];
          return (await gh.request<{ number: number; pull_request?: unknown }[]>("GET", `/repos/${e.CONTENT_REPO}/issues`, { query: { state: q.state, labels: q.labels, per_page: q.per_page, page: q.page } })).data;
        },
      },
      checkpoint: {
        getObject: async () => (await ports.store.get(e.CHECKPOINT_BUCKET, config.checkpointKey))?.toString("utf8"),
        putObject: (b) => ports.store.put(e.CHECKPOINT_BUCKET, config.checkpointKey, b, { contentType: "application/json" }),
      },
      // Any JSON answer to a signed probe means the API is up (an unknown lease is a normal 200 reply).
      taskApiReachable: async () => {
        await api.verifyLease({ lease: "LSE-000000", holder: 0 });
        return true;
      },
      invokeHygiene: (ev) => ports.invoker.invokeAsync(e.HYGIENE_FUNCTION_NAME, ev),
      now,
      log: (m, d) => log.info(m, d),
    };
    const r = await reconcile(deps);
    log.info("reconciler.done", { ...r });
    return r;
  };
}

let cached: ReturnType<typeof makeReconcilerHandler> | undefined;

export async function handler(_event: unknown) {
  cached ??= makeReconcilerHandler(process.env, { secrets: new CachedSecretStore(), invoker: new LambdaInvoker(), store: new S3ObjectStore() });
  return cached();
}
