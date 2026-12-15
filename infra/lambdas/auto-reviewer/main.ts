// Lambda entrypoint for `auto-reviewer` (Node 22, ESM; ADR 0035). Outside the VPC: Bedrock, GitHub raw and the
// API's public origin are reached directly. Env: AUTO_REVIEW_MODEL (default us.anthropic.claude-opus-5-5),
// TASK_API_BASE, INTERNAL_HMAC_SECRET_ARN, AWS_REGION; prices from policy/orchestrator.yaml bundled at build.
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import { autoReviewDeliveryKey, type AutoReviewJob } from "@shrincs/checker";
import { CachedSecretStore } from "../lib/aws/secrets.ts";
import { TaskApiClient } from "../lib/task-api.ts";
import { BedrockProvider, type ConverseOutput } from "../orchestrator/providers.ts";
import { handle } from "./handler.ts";

export const REQUIRED_ENV = ["TASK_API_BASE", "INTERNAL_HMAC_SECRET_ARN", "AWS_REGION"] as const;
/**
 * USD per million tokens: UPPER BOUNDS, kept at or above the Opus 5.5 list price ($4 input, $20 output, $0.20 cache read;
 * cache write not listed, taken as 1.25x input of the bound). Bedrock's own rate is not verified, so every worst-case
 * check over-reserves. Keep in step with policy/orchestrator.yaml (a unit test checks they are equal and >= list).
 */
export const LIST_PRICE_OPUS_5_5 = { input: 4, output: 20, cache_read: 0.2 } as const;
export const PRICES: Record<string, { input: number; output: number; cache_read: number; cache_write: number }> = {
  "bedrock:us.anthropic.claude-opus-5-5": { input: 5, output: 25, cache_read: 0.5, cache_write: 6.25 },
};

export async function handler(job: AutoReviewJob): Promise<Record<string, unknown>> {
  if (process.env.AUTO_REVIEW === "0") return { skipped: "AUTO_REVIEW=0" };
  for (const k of REQUIRED_ENV) if (!process.env[k]) throw new Error(`missing ${k}`);
  const region = process.env.AWS_REGION as string;
  const model = process.env.AUTO_REVIEW_MODEL || job.model;
  const bedrock = new BedrockRuntimeClient({ region });
  const provider = new BedrockProvider({ converse: async (input) => (await bedrock.send(new ConverseCommand(input))) as ConverseOutput }, model);
  const secrets = new CachedSecretStore(new SecretsManagerClient({ region }));
  const api = new TaskApiClient({ base: process.env.TASK_API_BASE as string, secret: () => secrets.getString(process.env.INTERNAL_HMAC_SECRET_ARN as string) });
  return handle(job, {
    provider, price: PRICES[`bedrock:${model}`],
    fetchText: async (url) => {
      const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    },
    report: async (ev) => {
      await api.postEvent(ev, autoReviewDeliveryKey(job));
    },
  });
}
