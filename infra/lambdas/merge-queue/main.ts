// Lambda entrypoint for `merge-queue` (Node 22, ESM; reserved concurrency 1). Placeholder until the shared
// adapters in infra/lambdas/lib land.
import type { MergeQueueEvent } from "./handler.ts";
import type { MergeQueueConfig } from "./ports.ts";

export const REQUIRED_ENV = ["AWS_REGION", "CONTENT_REPO", "BROKER_FUNCTION_NAME"] as const; // broker-merge

export function configFromEnv(env: Record<string, string | undefined>): MergeQueueConfig {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`merge-queue: missing env ${missing.join(", ")}`);
  const int = (k: string, d: number) => {
    const n = Number(env[k] ?? d);
    if (!Number.isInteger(n) || n < 1) throw new Error(`merge-queue: ${k} must be a positive integer`);
    return n;
  };
  return {
    baseRef: env.BASE_REF ?? "main",
    gateCheckName: env.GATE_CHECK_NAME ?? "shrincs-gate",
    gateAppSlug: env.GATE_APP_SLUG ?? "shrincs-review-bot",
    maxEnqueuePerRun: int("MAX_ENQUEUE_PER_RUN", 50),
    maxApiCalls: int("MAX_API_CALLS_PER_RUN", 120),
    pageSize: int("PAGE_SIZE", 100),
  };
}

export async function handler(_event: MergeQueueEvent): Promise<never> {
  throw new Error("merge-queue: not wired (adapters in infra/lambdas/lib pending)");
}
