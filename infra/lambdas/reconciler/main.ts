// Lambda entrypoint for `reconciler` (Node 22, ESM; reserved concurrency 1, every 15 minutes). Placeholder until
// the shared adapters in infra/lambdas/lib land.
import type { ReconcilerDeps } from "./ports.ts";

export const REQUIRED_ENV = [
  "AWS_REGION",
  "CONTENT_REPO",
  "TASK_API_BASE",
  "INTERNAL_HMAC_SECRET_ARN",
  "BROKER_FUNCTION_NAME", // broker-reconciler (BROKER_MODE=reconciler)
  "HYGIENE_FUNCTION_NAME",
  "CHECKPOINT_BUCKET",
] as const;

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

export async function handler(_event: unknown): Promise<never> {
  throw new Error("reconciler: not wired (adapters in infra/lambdas/lib pending)");
}
