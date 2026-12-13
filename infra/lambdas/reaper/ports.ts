// Ports for the reaper. Names follow the AWS SDK operations. The reaper holds no GitHub access at all: check runs
// are closed by asking result-collector (owner decision; ADR 5030).
import type { JobsTablePort } from "../dispatcher/jobs.ts";

export interface Ec2Instance {
  InstanceId: string;
  State: { Name: "pending" | "running" | "shutting-down" | "terminated" | "stopping" | "stopped" };
  LaunchTime: string; // ISO
  Tags?: { Key: string; Value: string }[];
}

export interface ReaperEc2Port {
  /** DescribeInstances filtered on `tag:shrincs:role = job` (all pages). */
  describeJobInstances(): Promise<Ec2Instance[]>;
  /** TerminateInstances (IAM: only instances tagged shrincs:role=job|checker). */
  terminateInstances(ids: string[]): Promise<void>;
}

export interface ReaperDeps {
  config: {
    maxRunningVms: number;
    /** Wait this long after termination for a late result upload before declaring failure. */
    resultGraceSeconds: number;
    /** Re-send `job-started` to the collector when a RUNNING job has no check run after this long. */
    checkGraceSeconds: number;
    /** Untracked tagged instances older than this are terminated as orphans. */
    orphanGraceSeconds: number;
  };
  jobs: JobsTablePort;
  ec2: ReaperEc2Port;
  /** SendMessage to the jobs queue (Spot re-enqueue). */
  sqs: { sendMessage(req: { MessageBody: string; DelaySeconds: number }): Promise<void> };
  /** Invoke result-collector asynchronously (InvocationType Event). */
  invokeCollector(payload: Record<string, unknown>): Promise<void>;
  /** PutMetricData in namespace `Shrincs/Runners`. */
  putMetricData(m: { MetricName: string; Value: number; Unit: "Count" }[]): Promise<void>;
  now(): Date;
  log(msg: string, data?: Record<string, unknown>): void;
}
