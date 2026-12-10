// Lambda entrypoint for `dispatcher` (Node 22, ESM). Placeholder until the shared adapters in infra/lambdas/lib
// land: `configFromEnv` is final, the port wiring is not (see ports.ts for the adapter contract).
import type { DispatcherConfig } from "./ports.ts";
import type { SqsEvent } from "./handler.ts";

export const REQUIRED_ENV = [
  "AWS_REGION",
  "CONTENT_REPO",
  "TASK_API_BASE",
  "INTERNAL_HMAC_SECRET_ARN",
  "BROKER_FUNCTION_NAME", // broker-dispatcher (contents:read)
  "COLLECTOR_FUNCTION_NAME",
  "JOBS_TABLE",
  "JOBS_QUEUE_URL",
  "STAGING_BUCKET",
  "LAUNCH_TEMPLATES", // JSON {job_type: launch-template-id}
  "RUNNER_SUBNETS", // comma-separated
  "MAX_RUNNING_VMS",
  "MAX_JOB_HOURS_PER_DAY",
  "PUSH_DEBOUNCE_SECONDS",
  "TARBALL_MAX_MIB",
] as const;

export function configFromEnv(env: Record<string, string | undefined>): DispatcherConfig {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`dispatcher: missing env ${missing.join(", ")}`);
  const int = (k: string, min: number) => {
    const n = Number(env[k]);
    if (!Number.isInteger(n) || n < min) throw new Error(`dispatcher: ${k} must be an integer ≥ ${min}`);
    return n;
  };
  const templates = JSON.parse(env.LAUNCH_TEMPLATES!) as Record<string, string>;
  return {
    stagingBucket: env.STAGING_BUCKET!,
    launchTemplates: templates,
    subnets: env.RUNNER_SUBNETS!.split(",").map((s) => s.trim()).filter(Boolean),
    maxRunningVms: int("MAX_RUNNING_VMS", 0),
    maxJobHoursPerDay: int("MAX_JOB_HOURS_PER_DAY", 0),
    debounceSeconds: int("PUSH_DEBOUNCE_SECONDS", 0),
    tarballMaxBytes: int("TARBALL_MAX_MIB", 1) * 1024 * 1024,
    enabledJobTypes: (env.ENABLED_JOB_TYPES ?? "harness-untrusted").split(",").map((s) => s.trim()).filter(Boolean),
    baseRef: env.BASE_REF ?? "main",
    capRetrySeconds: env.CAP_RETRY_SECONDS ? int("CAP_RETRY_SECONDS", 1) : 300,
    maxDeferrals: env.MAX_DEFERRALS ? int("MAX_DEFERRALS", 0) : 24,
  };
}

export async function handler(_event: SqsEvent): Promise<never> {
  throw new Error("dispatcher: not wired (adapters in infra/lambdas/lib pending)");
}
