// Lambda entrypoint for `site-deployer` (Node 22, ESM). Configuration comes from the environment; the AWS
// (S3, CloudFront) and GitHub-through-broker adapters are wired by the lead from infra/lambdas/lib, so until
// then `handler` throws "not wired". Trigger: EventBridge schedule (for example every 5 minutes) or a manual
// invoke; reserved concurrency 1 so two deploys never interleave (state.json is also written with If-Match).
import { readFileSync } from "node:fs";
import { loadTrustedRoots, type LoadedRoots, type TrustedRoot } from "./attestation.ts";
import { deploy, validatePrefix, type CdnPort, type DeployConfig, type DeployResult, type GithubPort, type StorePort } from "./handler.ts";

/** Must be set. AWS_REGION is set by the Lambda runtime. */
export const REQUIRED_ENV = ["SITE_BUCKET", "DISTRIBUTION_ID", "BROKER_FUNCTION_NAME", "AWS_REGION"] as const;
/** Optional, with defaults. */
export const OPTIONAL_ENV = {
  CONTENT_REPO: "shrincsnet/shrincs.review",
  SITE_PREFIX: "site/",
  RELEASE_TAG: "site-current",
  WORKFLOW_PATH: ".github/workflows/site.yml",
} as const;

export interface SiteDeployerEnv extends DeployConfig {
  bucket: string;
  distributionId: string;
  brokerFunctionName: string;
  region: string;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): SiteDeployerEnv {
  const missing = REQUIRED_ENV.filter((k) => !env[k]);
  if (missing.length) throw new Error(`site-deployer: missing environment ${missing.join(", ")}`);
  const opt = (k: keyof typeof OPTIONAL_ENV) => env[k] || OPTIONAL_ENV[k];
  const repo = opt("CONTENT_REPO");
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new Error("site-deployer: CONTENT_REPO must be owner/repo");
  const workflowPath = opt("WORKFLOW_PATH");
  if (!/^\.github\/workflows\/[A-Za-z0-9_.-]+\.ya?ml$/.test(workflowPath)) throw new Error("site-deployer: WORKFLOW_PATH must be .github/workflows/<file>.yml");
  return {
    bucket: env.SITE_BUCKET!,
    distributionId: env.DISTRIBUTION_ID!,
    brokerFunctionName: env.BROKER_FUNCTION_NAME!,
    region: env.AWS_REGION!,
    repo,
    sitePrefix: validatePrefix(opt("SITE_PREFIX")),
    releaseTag: opt("RELEASE_TAG"),
    workflowPath,
  };
}

/**
 * Pinned Sigstore trust roots, bundled next to this file. The owner fills `trusted-roots.json` from
 * `gh attestation trusted-root` (ADR 5050); with no certificate authority pinned every deploy is rejected.
 */
export function loadBundledRoots(): LoadedRoots {
  const raw = JSON.parse(readFileSync(new URL("./trusted-roots.json", import.meta.url), "utf8")) as { roots?: TrustedRoot[] };
  return loadTrustedRoots(raw.roots ?? []);
}

export interface Adapters {
  github: GithubPort;
  store: StorePort;
  cdn: CdnPort;
}

/** Build a handler from adapters; main wiring passes the real ones, tests pass fakes. */
export function makeHandler(cfg: SiteDeployerEnv, adapters: Adapters, roots: LoadedRoots) {
  return async (): Promise<DeployResult> => {
    const result = await deploy(cfg, { ...adapters, roots, log: (msg, fields) => console.log(JSON.stringify({ fn: "site-deployer", msg, ...fields })) });
    // A rejected release is not retried by Lambda (it would fail the same way); it is logged for the alarm.
    return result;
  };
}

export async function handler(): Promise<DeployResult> {
  loadConfig();
  throw new Error("site-deployer: not wired (adapters for S3, CloudFront and broker-deployer come from infra/lambdas/lib)");
}
