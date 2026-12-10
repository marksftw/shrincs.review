// dispatcher (03 §2.3 B "Job VM design", §2.3 D step 4; 01 REQ-583, REQ-585; threats T-10, T-11).
// SQS-triggered, reserved concurrency 1, so the cap checks below cannot race each other. Flow per PR event:
//   1. record `latest#<pr>` and re-send the event delayed by the debounce window (2 min);
//   2. when the delayed copy arrives and is still the latest push: cancel obsolete jobs for the PR, diff the touched
//      paths, and for each needed job type check the caps, consume the quota (`/internal/quotas/consume`, which also
//      reports maintainer exact-SHA approvals), launch the VM (Spot first) and stream the tarball to S3;
//   3. ask result-collector to open the `in_progress` check run (the dispatcher's broker scope is contents:read).
import { createHash } from "node:crypto";
import { TransformStream, type ReadableStream } from "node:stream/web";
import type { NormalizedEvent } from "../webhook-ingest/core.ts";
import {
  BOOT_GRACE_MIN, JOB_TYPES, instanceKey, jobHoursUsed, jobId, jobTypesFor, latestKey, runningCount, sourcesOf, utcDay,
  type JobRecord, type Market,
} from "./jobs.ts";
import type { DispatcherDeps, RunInstancesRequest } from "./ports.ts";

export type DispatchMessage =
  | { type: "event"; event: NormalizedEvent }
  | { type: "debounced"; event: NormalizedEvent; deferrals: number }
  | { type: "requeue"; job_id: string; market: "on-demand"; deferrals?: number };

export interface SqsEvent {
  Records: { messageId: string; body: string }[];
}

const JOB_EVENTS = new Set(["pull_request.opened", "pull_request.synchronize", "pull_request.reopened"]);
const SHA_RE = /^[0-9a-f]{40}$/;
const CAPACITY_ERRORS = new Set(["InsufficientInstanceCapacity", "SpotMaxPriceTooLow", "MaxSpotInstanceCountExceeded", "InsufficientCapacity", "UnfulfillableCapacity"]);
const TTL_DAYS = 30;

/** Parse a queue body: a bare NormalizedEvent from webhook-ingest, or one of our own envelopes. */
export function parseMessage(body: string): DispatchMessage | undefined {
  let v: unknown;
  try {
    v = JSON.parse(body);
  } catch {
    return undefined;
  }
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  if (o.type === "requeue" && typeof o.job_id === "string" && o.market === "on-demand") {
    return { type: "requeue", job_id: o.job_id, market: "on-demand", deferrals: typeof o.deferrals === "number" ? o.deferrals : 0 };
  }
  if (o.type === "debounced" && o.event && typeof o.event === "object") {
    return { type: "debounced", event: o.event as NormalizedEvent, deferrals: typeof o.deferrals === "number" ? o.deferrals : 0 };
  }
  if (o.type === "event" && o.event && typeof o.event === "object") return { type: "event", event: o.event as NormalizedEvent };
  if (typeof o.kind === "string") return { type: "event", event: o as unknown as NormalizedEvent };
  return undefined;
}

/** A PR event the dispatcher acts on: opened/synchronize/reopened, open, with a well-formed head SHA. */
export function jobWorthy(ev: NormalizedEvent): ev is NormalizedEvent & { pr: NonNullable<NormalizedEvent["pr"]> } {
  return JOB_EVENTS.has(ev.kind) && !!ev.pr && ev.pr.state === "open" && SHA_RE.test(ev.pr.head_sha) && Number.isInteger(ev.pr.number) && ev.pr.number > 0
    && Number.isInteger(ev.pr.author_id) && ev.pr.author_id > 0;
}

/** Errors past `maxBytes` with name `InputTooLarge`; the bytes are streamed through, never held. */
export function limitBytes(maxBytes: number): TransformStream<Uint8Array, Uint8Array> {
  let n = 0;
  return new TransformStream({
    transform(chunk, ctl) {
      n += chunk.byteLength;
      if (n > maxBytes) {
        const e = new Error(`input exceeds ${maxBytes} bytes`);
        e.name = "InputTooLarge";
        ctl.error(e);
        return;
      }
      ctl.enqueue(chunk);
    },
  });
}

export type Outcome = string; // e.g. "debouncing", "superseded", "no-job", "launched:<job>", "deferred:cap-running-vms"

function ttl(now: Date): number {
  return Math.floor(now.getTime() / 1000) + TTL_DAYS * 86400;
}

function iso(d: Date): string {
  return d.toISOString();
}

export class Dispatcher {
  constructor(private readonly d: DispatcherDeps) {}

  async handle(msg: DispatchMessage): Promise<Outcome[]> {
    if (msg.type === "requeue") return [await this.requeue(msg.job_id, msg.deferrals ?? 0)];
    const ev = msg.event;
    if (!jobWorthy(ev)) return ["ignored"];
    if (msg.type === "event") {
      // Debounce (03 §2.3 B, 2 minutes): remember the newest head and look again when the window has passed.
      await this.d.jobs.putItem({ kind: "latest", job_id: latestKey(ev.pr.number), head_sha: ev.pr.head_sha, at: iso(this.d.now()), expires_at: ttl(this.d.now()) });
      await this.d.sqs.sendMessage({ MessageBody: JSON.stringify({ type: "debounced", event: ev, deferrals: 0 }), DelaySeconds: Math.min(900, this.d.config.debounceSeconds) });
      return ["debouncing"];
    }
    const latest = await this.d.jobs.getItem(latestKey(ev.pr.number));
    if (latest && latest.kind === "latest" && latest.head_sha !== ev.pr.head_sha) return ["superseded"];
    const out: Outcome[] = [];
    const cancelled = await this.cancelObsolete(ev.pr.number, ev.pr.head_sha);
    if (cancelled.length) out.push(`cancelled:${cancelled.join(",")}`);
    const { files } = await this.d.github.compareCommits(this.d.config.baseRef, ev.pr.head_sha);
    const touched = files.filter((f) => f.status !== "removed").map((f) => f.filename);
    const types = jobTypesFor(touched, this.d.config.enabledJobTypes);
    if (types.length === 0) return [...out, "no-job"];
    for (const t of types) out.push(await this.dispatchOne(ev, t, msg.deferrals));
    return out;
  }

  /** REQ-585: at most one job per PR and type; a newer push cancels the job for the old commit. */
  async cancelObsolete(pr: number, headSha: string): Promise<string[]> {
    const jobs = await this.d.jobs.scanJobs();
    const old = jobs.filter((j) => j.pr === pr && j.head_sha !== headSha && (j.state === "QUEUED" || j.state === "RUNNING"));
    const done: string[] = [];
    for (const j of old) {
      const ok = await this.d.jobs.updateItem(j.job_id, { state: "CANCELLED", reason: "superseded", finished_at: iso(this.d.now()) }, { state_in: sourcesOf("CANCELLED") });
      if (!ok) continue;
      done.push(j.job_id);
      if (j.instance_id) {
        await this.d.ec2.terminateInstances([j.instance_id]);
        await this.d.lambda.invokeCollector({ instance_id: j.instance_id, outcome: "cancelled", reason: "superseded" });
      }
    }
    return done;
  }

  /** Cap check: running VMs and daily job-hours (03 §2.3 B). Returns a deferral reason or undefined. */
  private async capReason(jobType: string): Promise<string | undefined> {
    const jobs = await this.d.jobs.scanJobs();
    if (runningCount(jobs) >= this.d.config.maxRunningVms) return "cap-running-vms";
    const hours = jobHoursUsed(jobs, utcDay(this.d.now())) + (JOB_TYPES[jobType]?.timeout_min ?? 90) / 60;
    if (hours > this.d.config.maxJobHoursPerDay) return "cap-job-hours";
    return undefined;
  }

  private async defer(body: Record<string, unknown>, deferrals: number, reason: string): Promise<Outcome> {
    if (deferrals >= this.d.config.maxDeferrals) {
      this.d.log("dispatcher: dropped after deferrals", { reason, deferrals });
      return `dropped:${reason}`;
    }
    await this.d.sqs.sendMessage({ MessageBody: JSON.stringify({ ...body, deferrals: deferrals + 1 }), DelaySeconds: Math.min(900, this.d.config.capRetrySeconds) });
    return `deferred:${reason}`;
  }

  private async dispatchOne(ev: NormalizedEvent & { pr: NonNullable<NormalizedEvent["pr"]> }, jobType: string, deferrals: number): Promise<Outcome> {
    const pr = ev.pr;
    const id = jobId(pr.number, jobType, pr.head_sha);
    const existing = await this.d.jobs.getItem(id);
    if (existing && existing.kind === "job" && existing.state !== "QUEUED") return `exists:${id}`;
    const cap = await this.capReason(jobType);
    if (cap) return this.defer({ type: "debounced", event: ev }, deferrals, cap);
    // Eligibility (REQ-585): T1+ within quota, or a maintainer exact-SHA approval. The API decides both and is
    // idempotent by job_id, so a retry after a crash does not consume twice. Unreachable → throw → SQS retry.
    const q = await this.d.api.consumeQuota({ job_id: id, person: pr.author_id, job_type: jobType, pr: pr.number, head_sha: pr.head_sha });
    if (!q.allowed) return `not-eligible:${q.reason}`;
    const now = this.d.now();
    const job: JobRecord = existing && existing.kind === "job" ? existing : {
      kind: "job", job_id: id, pr: pr.number, head_sha: pr.head_sha, job_type: jobType, author_id: pr.author_id,
      market: "spot", attempt: 1, state: "QUEUED", created_at: iso(now), expires_at: ttl(now),
    };
    if (!existing) await this.d.jobs.putItem(job, { ifAbsent: true });
    return this.launch(job, "spot");
  }

  /** Reaper re-enqueue after a Spot interruption: one on-demand re-run that reuses the parent's check run. */
  private async requeue(parentId: string, deferrals: number): Promise<Outcome> {
    const parent = await this.d.jobs.getItem(parentId);
    if (!parent || parent.kind !== "job" || parent.attempt !== 1 || parent.requeued !== true) return "ignored";
    const latest = await this.d.jobs.getItem(latestKey(parent.pr));
    if (latest && latest.kind === "latest" && latest.head_sha !== parent.head_sha) return "superseded";
    const id = jobId(parent.pr, parent.job_type, parent.head_sha, 2);
    const existing = await this.d.jobs.getItem(id);
    if (existing && existing.kind === "job" && existing.state !== "QUEUED") return `exists:${id}`;
    const cap = await this.capReason(parent.job_type);
    if (cap) return this.defer({ type: "requeue", job_id: parentId, market: "on-demand" }, deferrals, cap);
    const now = this.d.now();
    const job: JobRecord = existing && existing.kind === "job" ? existing : {
      kind: "job", job_id: id, pr: parent.pr, head_sha: parent.head_sha, job_type: parent.job_type, author_id: parent.author_id,
      market: "on-demand", attempt: 2, parent_job_id: parent.job_id, state: "QUEUED", created_at: iso(now), expires_at: ttl(now),
      ...(parent.check_run_id !== undefined ? { check_run_id: parent.check_run_id } : {}),
    };
    if (!existing) await this.d.jobs.putItem(job, { ifAbsent: true });
    return this.launch(job, "on-demand");
  }

  private runRequest(job: JobRecord, market: Market, template: string): RunInstancesRequest {
    const subnets = this.d.config.subnets;
    const h = createHash("sha256").update(job.job_id).digest();
    const tags = [
      { Key: "shrincs:role", Value: "job" },
      { Key: "shrincs:job-id", Value: job.job_id },
      { Key: "shrincs:job-type", Value: job.job_type },
      { Key: "shrincs:pr", Value: String(job.pr) },
      { Key: "shrincs:head-sha", Value: job.head_sha },
      { Key: "shrincs:market", Value: market },
      { Key: "project", Value: "shrincs-review" },
    ];
    return {
      LaunchTemplate: { LaunchTemplateId: template, Version: "$Default" },
      NetworkInterfaces: [{ DeviceIndex: 0, SubnetId: subnets[h.readUInt32BE(0) % subnets.length]!, Groups: [...this.d.config.securityGroupIds], AssociatePublicIpAddress: false, DeleteOnTermination: true }],
      MinCount: 1,
      MaxCount: 1,
      ...(market === "spot" ? { InstanceMarketOptions: { MarketType: "spot" as const, SpotOptions: { SpotInstanceType: "one-time" as const, InstanceInterruptionBehavior: "terminate" as const } } } : {}),
      InstanceInitiatedShutdownBehavior: "terminate",
      TagSpecifications: [{ ResourceType: "instance", Tags: tags }, { ResourceType: "volume", Tags: tags }],
      // ≤64 ASCII characters; one launch per job and market even if this invocation is retried.
      ClientToken: createHash("sha256").update(`${job.job_id}|${market}`).digest("hex").slice(0, 48),
    };
  }

  private async launch(job: JobRecord, market: Market): Promise<Outcome> {
    const template = this.d.config.launchTemplates[job.job_type];
    if (!template || this.d.config.subnets.length === 0 || this.d.config.securityGroupIds.length === 0) {
      await this.d.jobs.updateItem(job.job_id, { state: "FAILED", reason: "no-launch-template", finished_at: iso(this.d.now()) }, { state_in: ["QUEUED"] });
      return `failed:no-launch-template`;
    }
    let instanceId: string;
    try {
      instanceId = (await this.d.ec2.runInstances(this.runRequest(job, market, template))).InstanceId;
    } catch (e) {
      // Only genuine Spot capacity errors fall back; anything else (IAM, bad parameters, throttling) is rethrown so
      // the SQS message fails visibly and is retried / dead-lettered instead of silently costing on-demand.
      if (market !== "spot" || !CAPACITY_ERRORS.has((e as Error).name)) throw e;
      market = "on-demand"; // no Spot capacity: fall back at once rather than leave the job queued
      instanceId = (await this.d.ec2.runInstances(this.runRequest(job, market, template))).InstanceId;
    }
    const now = this.d.now();
    const timeout = JOB_TYPES[job.job_type]?.timeout_min ?? 90;
    await this.d.jobs.putItem({ kind: "instance", job_id: instanceKey(instanceId), target: job.job_id, expires_at: job.expires_at });
    const ok = await this.d.jobs.updateItem(job.job_id, {
      state: "RUNNING", instance_id: instanceId, market, started_at: iso(now), day: utcDay(now),
      deadline_at: iso(new Date(now.getTime() + (timeout + BOOT_GRACE_MIN) * 60_000)),
    }, { state_in: sourcesOf("RUNNING") });
    if (!ok) {
      // Cancelled while we launched: do not leave the VM behind.
      await this.d.ec2.terminateInstances([instanceId]);
      return `cancelled-during-launch:${job.job_id}`;
    }
    await this.d.lambda.invokeCollector({ type: "job-started", instance_id: instanceId });
    try {
      await this.stage(job, instanceId);
    } catch (e) {
      const reason = (e as Error).name === "InputTooLarge" ? "input-too-large" : "staging-failed";
      this.d.log("dispatcher: staging failed", { job_id: job.job_id, reason });
      await this.d.ec2.terminateInstances([instanceId]);
      await this.d.lambda.invokeCollector({ instance_id: instanceId, outcome: "failure", reason });
      return `failed:${reason}`;
    }
    return `launched:${job.job_id}`;
  }

  /** T-11: stream the tarball at head_sha to S3 (≤ tarballMaxBytes); never buffered or unpacked in Lambda. */
  private async stage(job: JobRecord, instanceId: string): Promise<void> {
    const { body, contentLength } = await this.d.github.downloadTarballArchive(job.head_sha);
    if (contentLength !== undefined && contentLength > this.d.config.tarballMaxBytes) {
      await body.cancel();
      const e = new Error("input too large");
      e.name = "InputTooLarge";
      throw e;
    }
    const limited: ReadableStream<Uint8Array> = body.pipeThrough(limitBytes(this.d.config.tarballMaxBytes));
    await this.d.s3.putObject({ Bucket: this.d.config.stagingBucket, Key: `jobs/${instanceId}/input.tar.gz`, Body: limited, ContentType: "application/gzip" });
  }
}

/** Lambda SQS entry: one message per batch (batch_size 1); transient errors are reported for SQS retry. */
export function makeHandler(deps: DispatcherDeps) {
  const d = new Dispatcher(deps);
  return async (event: SqsEvent): Promise<{ batchItemFailures: { itemIdentifier: string }[] }> => {
    const failures: { itemIdentifier: string }[] = [];
    for (const r of event.Records ?? []) {
      const msg = parseMessage(r.body);
      if (!msg) {
        deps.log("dispatcher: unparseable message dropped", { messageId: r.messageId });
        continue;
      }
      try {
        const out = await d.handle(msg);
        deps.log("dispatcher: done", { messageId: r.messageId, out });
      } catch (e) {
        deps.log("dispatcher: transient failure", { messageId: r.messageId, error: (e as Error).name });
        failures.push({ itemIdentifier: r.messageId });
      }
    }
    return { batchItemFailures: failures };
  };
}
