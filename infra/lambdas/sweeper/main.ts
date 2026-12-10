// Lambda entrypoint for `sweeper` (Node 22, ESM; daily, re-invoked hourly until the day's sweep is done).
// Placeholder until the shared adapters in infra/lambdas/lib land.
import type { SweeperConfig } from "./ports.ts";

export const REQUIRED_ENV = [
  "AWS_REGION",
  "CONTENT_REPO",
  "TASK_API_BASE",
  "INTERNAL_HMAC_SECRET_ARN",
  "BROKER_FUNCTION_NAME", // a broker with pull_requests/issues/discussions write + checks read (ADR 5036)
  "CHECKPOINT_BUCKET",
] as const;

export function configFromEnv(env: Record<string, string | undefined>): SweeperConfig & { checkpointKey: string } {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`sweeper: missing env ${missing.join(", ")}`);
  const int = (k: string, d: number) => {
    const n = Number(env[k] ?? d);
    if (!Number.isInteger(n) || n < 1) throw new Error(`sweeper: ${k} must be a positive integer`);
    return n;
  };
  return {
    gateCheckName: env.GATE_CHECK_NAME ?? "shrincs-gate",
    gateAppSlug: env.GATE_APP_SLUG ?? "shrincs-review-bot",
    findingsCategory: env.FINDINGS_CATEGORY ?? "findings",
    staleWarnDays: int("STALE_WARN_DAYS", 3),
    staleCloseDays: int("STALE_CLOSE_DAYS", 7),
    conflictCloseDays: int("CONFLICT_CLOSE_DAYS", 3),
    pageSize: int("PAGE_SIZE", 50),
    maxApiCalls: int("MAX_API_CALLS_PER_RUN", 400),
    checkpointKey: env.CHECKPOINT_KEY ?? "sweeper/state.json",
  };
}

export async function handler(_event: unknown): Promise<never> {
  throw new Error("sweeper: not wired (adapters in infra/lambdas/lib pending)");
}
