// Ports for the dispatcher. Method names follow the GitHub REST and AWS SDK operations they wrap so the shared
// adapters in infra/lambdas/lib can implement them one-to-one. GitHub calls go through `broker-dispatcher`
// (installation token with `contents:read` only, 03 §2.3 D): the dispatcher never creates check runs (ADR 5030).
import type { ReadableStream } from "node:stream/web";
import type { JobsTablePort, Market } from "./jobs.ts";

export interface CompareFile {
  filename: string;
  status: string; // added | modified | removed | renamed | ...
}

export interface DispatcherGithubPort {
  /** GET /repos/{owner}/{repo}/compare/{base}...{head} (contents:read). Files of the three-dot diff. */
  compareCommits(base: string, head: string): Promise<{ files: CompareFile[] }>;
  /** GET /repos/{owner}/{repo}/tarball/{ref}: the archive as a stream, never buffered or unpacked here. */
  downloadTarballArchive(ref: string): Promise<{ body: ReadableStream<Uint8Array>; contentLength?: number }>;
}

export interface QuotaConsumeRequest {
  job_id: string;
  person: number;
  job_type: string;
  pr: number;
  head_sha: string;
}

export interface QuotaConsumeResponse {
  job_id: string;
  allowed: boolean;
  /** ok | maintainer-approved-sha | below-entry-bar | quota-exhausted */
  reason: string;
  remaining?: number;
  replayed?: boolean;
}

export interface DispatcherTaskApiPort {
  /** POST /internal/quotas/consume (internal HMAC, ADR 0007). Throws when unreachable. Idempotent by job_id. */
  consumeQuota(body: QuotaConsumeRequest): Promise<QuotaConsumeResponse>;
}

export interface RunInstancesRequest {
  LaunchTemplate: { LaunchTemplateId: string; Version?: string };
  /** The launch templates define `network_interfaces`, so the subnet goes here, never as a top-level SubnetId. */
  NetworkInterfaces: [{ DeviceIndex: 0; SubnetId: string; Groups: string[]; AssociatePublicIpAddress: false; DeleteOnTermination: true }];
  MinCount: 1;
  MaxCount: 1;
  InstanceMarketOptions?: { MarketType: "spot"; SpotOptions: { SpotInstanceType: "one-time"; InstanceInterruptionBehavior: "terminate" } };
  InstanceInitiatedShutdownBehavior: "terminate";
  TagSpecifications: { ResourceType: "instance" | "volume"; Tags: { Key: string; Value: string }[] }[];
  ClientToken: string;
}

export interface Ec2Port {
  /** RunInstances. Rejects with an error whose `name` is the EC2 error code (e.g. InsufficientInstanceCapacity). */
  runInstances(req: RunInstancesRequest): Promise<{ InstanceId: string }>;
  /** TerminateInstances. IAM only allows it on instances tagged `shrincs:role=job`. */
  terminateInstances(ids: string[]): Promise<void>;
}

export interface S3PutPort {
  /** PutObject (the adapter uses a multipart upload when the stream length is unknown). */
  putObject(req: { Bucket: string; Key: string; Body: ReadableStream<Uint8Array>; ContentType: string }): Promise<void>;
}

export interface SqsPort {
  /** SendMessage on the jobs queue (debounce and cap deferral). DelaySeconds ≤ 900. */
  sendMessage(req: { MessageBody: string; DelaySeconds: number }): Promise<void>;
}

export interface LambdaInvokePort {
  /** Invoke `result-collector` asynchronously (InvocationType Event). */
  invokeCollector(payload: Record<string, unknown>): Promise<void>;
}

export interface DispatcherConfig {
  stagingBucket: string;
  /** Launch template ID per job type (env LAUNCH_TEMPLATES, JSON). */
  launchTemplates: Record<string, string>;
  subnets: string[];
  /** Runner security group(s) (env RUNNER_SECURITY_GROUP_IDS); restated because NetworkInterfaces replaces the template's. */
  securityGroupIds: string[];
  maxRunningVms: number;
  maxJobHoursPerDay: number;
  debounceSeconds: number;
  tarballMaxBytes: number;
  enabledJobTypes: string[];
  baseRef: string; // default branch for the touched-path diff
  /** Deferral retry interval when a cap is full, and the number of deferrals before the event is dropped. */
  capRetrySeconds: number;
  maxDeferrals: number;
}

export interface DispatcherDeps {
  config: DispatcherConfig;
  github: DispatcherGithubPort;
  api: DispatcherTaskApiPort;
  jobs: JobsTablePort;
  ec2: Ec2Port;
  s3: S3PutPort;
  sqs: SqsPort;
  lambda: LambdaInvokePort;
  now(): Date;
  log(msg: string, data?: Record<string, unknown>): void;
}

export type { Market };
