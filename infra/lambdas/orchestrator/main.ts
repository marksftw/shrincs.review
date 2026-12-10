// Lambda entrypoint for `orchestrator` (Node 22, ESM). Wires the real ledger (DynamoDB) and model provider
// (Bedrock Converse). The GitHub and Task API ports are not wired yet: the shared adapter library
// (infra/lambdas/lib) provides them later. Until then a pass that gets past the kill switch, the trigger check and
// admission fails with "not wired" before any model call.
//
// AWS SDK packages are loaded dynamically so this file typechecks before they are added to the workspace:
//   @aws-sdk/client-bedrock-runtime 3.1188.0, @aws-sdk/client-dynamodb 3.1188.0 (exact pins).
import { loadConfig, REQUIRED_ENV as REQUIRED, type OrchestratorConfig } from "./config.ts";
import { DynamoLedgerStore, type DynamoClient } from "./dynamo.ts";
import { runPass, type GithubPort, type OrchestratorDeps, type TaskApiPort } from "./handler.ts";
import { makeProviders, type ConverseClient, type ConverseInput, type ConverseOutput } from "./providers.ts";

export const REQUIRED_ENV: string[] = [...REQUIRED];

type SdkClient = { send(command: unknown): Promise<unknown> };
type Ctor<A> = new (arg: A) => unknown;

const load = (name: string): Promise<Record<string, unknown>> => import(name) as Promise<Record<string, unknown>>;

async function bedrockClient(region: string): Promise<ConverseClient> {
  const sdk = await load("@aws-sdk/client-bedrock-runtime");
  const Client = sdk.BedrockRuntimeClient as new (c: { region: string }) => SdkClient;
  const Converse = sdk.ConverseCommand as Ctor<ConverseInput>;
  const c = new Client({ region });
  return { converse: async (input) => (await c.send(new Converse(input))) as ConverseOutput };
}

async function dynamoClient(region: string): Promise<DynamoClient> {
  const sdk = await load("@aws-sdk/client-dynamodb");
  const Client = sdk.DynamoDBClient as new (c: { region: string }) => SdkClient;
  const Transact = sdk.TransactWriteItemsCommand as Ctor<unknown>;
  const Get = sdk.GetItemCommand as Ctor<unknown>;
  const c = new Client({ region });
  return {
    transactWriteItems: async (input) => c.send(new Transact(input)),
    getItem: async (input) => (await c.send(new Get(input))) as Awaited<ReturnType<DynamoClient["getItem"]>>,
  };
}

const notWired = (port: string) => () => Promise.reject(new Error(`orchestrator: ${port} port not wired (infra/lambdas/lib adapter pending)`));

const taskApiNotWired: TaskApiPort = {
  orchestratorPaused: notWired("TaskApi.orchestratorPaused"),
  reassignableLeases: notWired("TaskApi.reassignableLeases"),
  intake: notWired("TaskApi.intake"),
  taskStats: notWired("TaskApi.taskStats"),
  queueStats: notWired("TaskApi.queueStats"),
  reassign: notWired("TaskApi.reassign"),
  publishRunReport: notWired("TaskApi.publishRunReport"),
};

const githubNotWired: GithubPort = {
  orchestratorPrStats: notWired("Github.orchestratorPrStats"),
  graphNodes: notWired("Github.graphNodes"),
  areas: notWired("Github.areas"),
  setLabel: notWired("Github.setLabel"),
  openPr: notWired("Github.openPr"),
};

let cached: Promise<OrchestratorDeps> | undefined;

async function build(config: OrchestratorConfig): Promise<OrchestratorDeps> {
  const [ddb, bedrock] = await Promise.all([dynamoClient(config.region), config.providers.includes("bedrock") ? bedrockClient(config.region) : undefined]);
  return {
    config,
    ledger: new DynamoLedgerStore(ddb, config.budgetTable),
    providers: makeProviders(config.providers, config.bedrockModelId, { bedrock: bedrock ? () => bedrock : undefined }),
    taskApi: taskApiNotWired,
    github: githubNotWired,
    log: (line) => console.log(JSON.stringify(line)),
  };
}

export async function handler(event: unknown): Promise<unknown> {
  const config = loadConfig(process.env);
  // Kill switch first: when disabled, nothing is constructed and nothing is called.
  if (!config.enabled) return { status: "disabled", reason: "ORCHESTRATOR_ENABLED is not true" };
  cached ??= build(config);
  const deps = await cached;
  const result = await runPass({ ...deps, config }, event);
  // The run report already went to the Task API; the Lambda result carries only the summary.
  return result.status === "completed"
    ? { status: result.status, run: result.report.id, dry_run: result.report.dry_run, actions: result.report.actions.length, dropped: result.report.dropped.length, spend_usd: result.report.spend_usd }
    : result;
}
