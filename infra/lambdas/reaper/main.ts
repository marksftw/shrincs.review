// Lambda entrypoint for `reaper` (Node 22, ESM; reserved concurrency 1). No GitHub access: check runs are closed by
// async-invoking result-collector. The RunningVMs metric goes out as a CloudWatch Embedded Metric Format log line
// (namespace Shrincs/Runners), so no CloudWatch SDK client or PutMetricData call is needed.
import { DynamoTable } from "../lib/aws/dynamodb.ts";
import { Ec2Compute } from "../lib/aws/ec2.ts";
import { LambdaInvoker } from "../lib/aws/lambda.ts";
import { SqsQueue } from "../lib/aws/sqs.ts";
import { makeLogger, readEnv, type Logger } from "../lib/env.ts";
import type { Compute, FunctionInvoker, Queue, ScannableTable } from "../lib/ports.ts";
import { DynamoJobsTable } from "../dispatcher/jobs-table.ts";
import { makeHandler, type EventBridgeEvent } from "./handler.ts";
import type { Ec2Instance, ReaperDeps } from "./ports.ts";

export const REQUIRED_ENV = ["AWS_REGION", "JOBS_TABLE", "JOB_QUEUE_URL", "COLLECTOR_FUNCTION_NAME", "MAX_RUNNING_VMS"] as const;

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

/** CloudWatch Embedded Metric Format record. */
export function emfLine(metrics: { MetricName: string; Value: number; Unit: "Count" }[], now: Date): string {
  const rec: Record<string, unknown> = {
    _aws: { Timestamp: now.getTime(), CloudWatchMetrics: [{ Namespace: "Shrincs/Runners", Dimensions: [[]], Metrics: metrics.map((m) => ({ Name: m.MetricName, Unit: m.Unit })) }] },
  };
  for (const m of metrics) rec[m.MetricName] = m.Value;
  return JSON.stringify(rec);
}

export interface ReaperPorts {
  invoker: FunctionInvoker;
  table: ScannableTable;
  compute: Compute;
  queue: Queue;
  now?: () => Date;
  logger?: Logger;
  /** Where EMF lines go (stdout in Lambda). */
  emit?: (line: string) => void;
}

export function makeReaperHandler(env: Record<string, string | undefined>, ports: ReaperPorts) {
  const config = configFromEnv(env);
  const e = readEnv(REQUIRED_ENV, [], env);
  const log = ports.logger ?? makeLogger({ fn: "reaper" });
  const now = ports.now ?? (() => new Date());
  const emit = ports.emit ?? ((l: string) => console.log(l));
  const deps: ReaperDeps = {
    config,
    jobs: new DynamoJobsTable(ports.table, e.JOBS_TABLE, now),
    ec2: {
      describeJobInstances: async () => (await ports.compute.describe({ tags: { "shrincs:role": "job" } })).map((i): Ec2Instance => ({
        InstanceId: i.id, State: { Name: i.state as Ec2Instance["State"]["Name"] }, LaunchTime: (i.launchTime ?? new Date(0)).toISOString(),
        Tags: Object.entries(i.tags).map(([Key, Value]) => ({ Key, Value })),
      })),
      terminateInstances: (ids) => ports.compute.terminate(ids),
    },
    sqs: { sendMessage: async (m) => void (await ports.queue.send(e.JOB_QUEUE_URL, m.MessageBody, { delaySeconds: m.DelaySeconds })) },
    invokeCollector: (p) => ports.invoker.invokeAsync(e.COLLECTOR_FUNCTION_NAME, p),
    putMetricData: async (m) => emit(emfLine(m, now())),
    now,
    log: (msg, data) => log.info(msg, data),
  };
  return makeHandler(deps);
}

let cached: ReturnType<typeof makeReaperHandler> | undefined;

export async function handler(event: EventBridgeEvent) {
  cached ??= makeReaperHandler(process.env, { invoker: new LambdaInvoker(), table: new DynamoTable(), compute: new Ec2Compute(), queue: new SqsQueue() });
  return cached(event);
}
