// Lambda entrypoint for `reaper` (Node 22, ESM; reserved concurrency 1). Placeholder until the shared adapters in
// infra/lambdas/lib land.
import type { EventBridgeEvent } from "./handler.ts";
import type { ReaperDeps } from "./ports.ts";

export const REQUIRED_ENV = ["AWS_REGION", "JOBS_TABLE", "JOBS_QUEUE_URL", "COLLECTOR_FUNCTION_NAME", "MAX_RUNNING_VMS"] as const;

export function configFromEnv(env: Record<string, string | undefined>): ReaperDeps["config"] {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`reaper: missing env ${missing.join(", ")}`);
  const int = (k: string, d: number) => {
    const n = Number(env[k] ?? d);
    if (!Number.isInteger(n) || n < 0) throw new Error(`reaper: ${k} must be a non-negative integer`);
    return n;
  };
  return {
    maxRunningVms: int("MAX_RUNNING_VMS", 4),
    resultGraceSeconds: int("RESULT_GRACE_SECONDS", 300),
    checkGraceSeconds: int("CHECK_GRACE_SECONDS", 120),
    orphanGraceSeconds: int("ORPHAN_GRACE_SECONDS", 600),
  };
}

export async function handler(_event: EventBridgeEvent): Promise<never> {
  throw new Error("reaper: not wired (adapters in infra/lambdas/lib pending)");
}
