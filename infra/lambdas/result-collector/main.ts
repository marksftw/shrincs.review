// Lambda entrypoint for `result-collector` (Node 22, ESM; reserved concurrency 5). Placeholder until the shared
// adapters in infra/lambdas/lib land. Requires a Node 22 runtime with node:zlib zstd (≥ 22.15, ADR 5032).
import type { CollectorEvent } from "./handler.ts";
import type { CollectorConfig } from "./ports.ts";

export const REQUIRED_ENV = [
  "AWS_REGION",
  "CONTENT_REPO",
  "BROKER_FUNCTION_NAME", // broker-collector (checks:write)
  "JOBS_TABLE",
  "RESULTS_BUCKET",
  "ARTIFACTS_BUCKET",
  "ARTIFACTS_BASE_URL", // https://artifacts.shrincs.review
  "RESULT_MAX_MIB",
] as const;

export function configFromEnv(env: Record<string, string | undefined>): CollectorConfig {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`result-collector: missing env ${missing.join(", ")}`);
  const mib = (k: string, d: number) => {
    const n = Number(env[k] ?? d);
    if (!Number.isInteger(n) || n < 1) throw new Error(`result-collector: ${k} must be a positive integer`);
    return n * 1024 * 1024;
  };
  const base = env.ARTIFACTS_BASE_URL!.replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9.-]+$/.test(base)) throw new Error("result-collector: ARTIFACTS_BASE_URL must be an https origin");
  return {
    resultsBucket: env.RESULTS_BUCKET!, artifactsBucket: env.ARTIFACTS_BUCKET!, artifactsBaseUrl: base, repo: env.CONTENT_REPO!,
    resultMaxBytes: mib("RESULT_MAX_MIB", 100), unpackedMaxBytes: mib("RESULT_UNPACKED_MAX_MIB", 128), logMaxBytes: mib("LOG_MAX_MIB", 20),
  };
}

export async function handler(_event: CollectorEvent): Promise<never> {
  throw new Error("result-collector: not wired (adapters in infra/lambdas/lib pending)");
}
