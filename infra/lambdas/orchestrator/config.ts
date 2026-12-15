// Environment configuration for the orchestrator Lambda. Parsing fails closed: a malformed value throws at start-up
// instead of silently widening a limit.
import { budgetLimits, usdToMicros, type BudgetLimits } from "./budget.ts";
import { ORCHESTRATOR_POLICY, type OrchestratorPolicy, type Price } from "./policy.ts";

export const DEFAULT_PROVIDERS = ["bedrock"];
export const DEFAULT_BEDROCK_MODEL_ID = "us.anthropic.claude-opus-5-5";

/** Required by main.ts (shared names from the Lambda contract plus the budget table and the kill switch). */
export const REQUIRED_ENV = [
  "ORCHESTRATOR_ENABLED",
  "BUDGET_TABLE",
  "CONTENT_REPO",
  "PLATFORM_REPO",
  "TASK_API_BASE",
  "INTERNAL_HMAC_SECRET_ARN",
  "BROKER_FUNCTION_NAME",
  "AWS_REGION",
] as const;

/** Optional, with defaults. */
export const OPTIONAL_ENV = [
  "ORCHESTRATOR_DRY_RUN",
  "ORCHESTRATOR_PROVIDERS",
  "BEDROCK_MODEL_ID",
  "ORCHESTRATOR_MONTHLY_CAP_USD",
  "ORCHESTRATOR_DAILY_ALLOWANCE_USD",
  "ORCHESTRATOR_RUN_CEILING_USD",
  "ORCHESTRATOR_PRICES",
] as const;

export interface OrchestratorConfig {
  enabled: boolean;
  dryRun: boolean;
  providers: string[];
  bedrockModelId: string;
  budgetTable: string;
  limits: BudgetLimits;
  policy: OrchestratorPolicy;
  contentRepo: string;
  platformRepo: string;
  taskApiBase: string;
  hmacSecretArn: string;
  brokerFunction: string;
  region: string;
}

type Env = Record<string, string | undefined>;

function usd(env: Env, name: string, dflt: number): number {
  const v = env[name];
  if (v === undefined || v === "") return dflt;
  if (!/^\d+(\.\d{1,6})?$/.test(v)) throw new Error(`${name}: expected a non-negative decimal USD amount`);
  return Number(v);
}

function parsePrices(raw: string | undefined, base: Record<string, Price>): Record<string, Price> {
  if (raw === undefined || raw === "") return base;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    throw new Error("ORCHESTRATOR_PRICES: not JSON");
  }
  if (typeof v !== "object" || v === null || Array.isArray(v)) throw new Error("ORCHESTRATOR_PRICES: expected an object");
  const out = { ...base };
  for (const [k, p] of Object.entries(v as Record<string, unknown>)) {
    const q = p as Record<string, unknown>;
    const fields = ["input", "output", "cache_read", "cache_write"] as const;
    if (!/^[a-z]+:[A-Za-z0-9.:_-]+$/.test(k) || typeof p !== "object" || p === null || fields.some((f) => typeof q[f] !== "number" || !Number.isFinite(q[f] as number) || (q[f] as number) < 0)) {
      throw new Error(`ORCHESTRATOR_PRICES: bad entry ${JSON.stringify(k)}`);
    }
    out[k] = { input: q.input as number, output: q.output as number, cache_read: q.cache_read as number, cache_write: q.cache_write as number };
  }
  return out;
}

export function parseProviders(raw: string | undefined): string[] {
  if (raw === undefined || raw === "") return [...DEFAULT_PROVIDERS];
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    throw new Error("ORCHESTRATOR_PROVIDERS: expected a JSON list such as [\"bedrock\"]");
  }
  if (!Array.isArray(v) || v.length === 0 || v.some((x) => typeof x !== "string" || !/^[a-z]+$/.test(x))) {
    throw new Error("ORCHESTRATOR_PROVIDERS: expected a non-empty JSON list of provider names");
  }
  return [...new Set(v as string[])];
}

export function loadConfig(env: Env, base: OrchestratorPolicy = ORCHESTRATOR_POLICY): OrchestratorConfig {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length > 0) throw new Error(`missing env: ${missing.join(", ")}`);
  const monthly = usd(env, "ORCHESTRATOR_MONTHLY_CAP_USD", base.budget.monthly_cap_usd);
  const daily = usd(env, "ORCHESTRATOR_DAILY_ALLOWANCE_USD", base.budget.daily_allowance_usd);
  const policy: OrchestratorPolicy = {
    ...base,
    budget: { ...base.budget, monthly_cap_usd: monthly, daily_allowance_usd: daily },
    prices_usd_per_mtok: parsePrices(env.ORCHESTRATOR_PRICES, base.prices_usd_per_mtok),
  };
  const limits = budgetLimits(policy.budget);
  const ceiling = env.ORCHESTRATOR_RUN_CEILING_USD;
  if (ceiling !== undefined && ceiling !== "") limits.runCeiling = usdToMicros(usd(env, "ORCHESTRATOR_RUN_CEILING_USD", 0));
  if (limits.dailyAllowance > limits.monthlyCap) throw new Error("ORCHESTRATOR_DAILY_ALLOWANCE_USD exceeds the monthly cap");
  if (limits.runCeiling > limits.dailyAllowance) throw new Error("ORCHESTRATOR_RUN_CEILING_USD exceeds the daily allowance");
  const model = env.BEDROCK_MODEL_ID || DEFAULT_BEDROCK_MODEL_ID;
  if (!/^[A-Za-z0-9.:_-]{1,200}$/.test(model)) throw new Error("BEDROCK_MODEL_ID: unexpected characters");
  return {
    // Kill switch: anything but the exact string "true" means off.
    enabled: env.ORCHESTRATOR_ENABLED === "true",
    // Dry run unless explicitly "false".
    dryRun: env.ORCHESTRATOR_DRY_RUN !== "false",
    providers: parseProviders(env.ORCHESTRATOR_PROVIDERS),
    bedrockModelId: model,
    budgetTable: env.BUDGET_TABLE as string,
    limits,
    policy,
    contentRepo: env.CONTENT_REPO as string,
    platformRepo: env.PLATFORM_REPO as string,
    taskApiBase: env.TASK_API_BASE as string,
    hmacSecretArn: env.INTERNAL_HMAC_SECRET_ARN as string,
    brokerFunction: env.BROKER_FUNCTION_NAME as string,
    region: env.AWS_REGION as string,
  };
}
