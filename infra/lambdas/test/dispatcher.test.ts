import { ReadableStream } from "node:stream/web";
import { describe, expect, it } from "vitest";
import type { NormalizedEvent } from "../webhook-ingest/core.ts";
import { Dispatcher, limitBytes, makeHandler, parseMessage, type DispatchMessage } from "../dispatcher/handler.ts";
import { canTransition, jobHoursUsed, jobId, jobTypesFor, sourcesOf, type JobRecord } from "../dispatcher/jobs.ts";
import { REQUIRED_ENV, configFromEnv } from "../dispatcher/main.ts";
import type { CompareFile, DispatcherDeps, QuotaConsumeRequest, RunInstancesRequest } from "../dispatcher/ports.ts";
import { Clock, FakeJobsTable } from "./dispatcher-fakes.ts";

const SHA1 = "a".repeat(40);
const SHA2 = "b".repeat(40);

function prEvent(sha = SHA1, kind = "pull_request.synchronize"): NormalizedEvent {
  return {
    kind, delivery: "d-1", repo: "shrincsnet/shrincs.review", sender: { id: 42, login: "alice" },
    pr: { number: 7, head_sha: sha, base_ref: "main", head_ref: "t/TASK-000001/3/FND-000010", head_repo: "alice/shrincs.review", title: "x", author_id: 42, author_login: "alice", state: "open", merged: false, merge_commit_sha: null },
  };
}

function bytes(n: number): ReadableStream<Uint8Array> {
  let left = n;
  return new ReadableStream<Uint8Array>({
    pull(ctl) {
      if (left <= 0) return ctl.close();
      const c = new Uint8Array(Math.min(left, 64 * 1024));
      left -= c.byteLength;
      ctl.enqueue(c);
    },
  });
}

function setup(over: { files?: CompareFile[]; quota?: (b: QuotaConsumeRequest) => { allowed: boolean; reason: string }; tarball?: number; contentLength?: number; spotError?: string } = {}) {
  const clock = new Clock();
  const jobs = new FakeJobsTable();
  const calls = { run: [] as RunInstancesRequest[], terminated: [] as string[], sent: [] as { body: any; delay: number }[], collector: [] as Record<string, unknown>[], put: [] as { Key: string; size: number }[], quota: [] as QuotaConsumeRequest[], logs: [] as string[] };
  let iid = 0;
  const deps: DispatcherDeps = {
    config: {
      stagingBucket: "shrincs-review-staging", launchTemplates: { "harness-untrusted": "lt-0abc" }, subnets: ["subnet-1", "subnet-2"], securityGroupIds: ["sg-runner"],
      maxRunningVms: 4, maxJobHoursPerDay: 40, debounceSeconds: 120, tarballMaxBytes: 1024 * 1024, enabledJobTypes: ["harness-untrusted"],
      baseRef: "main", capRetrySeconds: 300, maxDeferrals: 2,
    },
    github: {
      compareCommits: async () => ({ files: over.files ?? [{ filename: "findings/FND-000010/evidence/poc.py", status: "added" }, { filename: "findings/FND-000010/finding.md", status: "added" }] }),
      downloadTarballArchive: async () => ({ body: bytes(over.tarball ?? 1000), contentLength: over.contentLength }),
    },
    api: {
      consumeQuota: async (b) => {
        calls.quota.push(b);
        return { job_id: b.job_id, ...(over.quota ? over.quota(b) : { allowed: true, reason: "ok" }) };
      },
    },
    jobs,
    ec2: {
      runInstances: async (r) => {
        calls.run.push(r);
        if (over.spotError && r.InstanceMarketOptions) {
          const e = new Error("no capacity");
          e.name = over.spotError;
          throw e;
        }
        return { InstanceId: `i-${String(++iid).padStart(17, "0")}` };
      },
      terminateInstances: async (ids) => void calls.terminated.push(...ids),
    },
    s3: {
      putObject: async (r) => {
        let size = 0;
        for await (const c of r.Body) size += c.byteLength;
        calls.put.push({ Key: r.Key, size });
      },
    },
    sqs: { sendMessage: async (m) => void calls.sent.push({ body: JSON.parse(m.MessageBody), delay: m.DelaySeconds }) },
    lambda: { invokeCollector: async (p) => void calls.collector.push(p) },
    now: clock.now,
    log: (m) => void calls.logs.push(m),
  };
  return { deps, jobs, calls, clock, d: new Dispatcher(deps) };
}

/** Fresh event, then its debounced copy. */
async function arrive(d: Dispatcher, calls: { sent: { body: any }[] }, ev: NormalizedEvent) {
  expect(await d.handle({ type: "event", event: ev })).toEqual(["debouncing"]);
  const m = calls.sent.at(-1)!.body as DispatchMessage;
  return m;
}

describe("job model", () => {
  it("allows only forward state transitions", () => {
    expect(canTransition("QUEUED", "RUNNING")).toBe(true);
    expect(canTransition("RUNNING", "TIMED_OUT")).toBe(true);
    expect(canTransition("DONE", "RUNNING")).toBe(false);
    expect(canTransition("CANCELLED", "DONE")).toBe(false);
    expect(sourcesOf("CANCELLED").sort()).toEqual(["QUEUED", "RUNNING"]);
  });
  it("picks job types from touched paths", () => {
    expect(jobTypesFor(["findings/FND-000001/evidence/a.py"], ["harness-untrusted"])).toEqual(["harness-untrusted"]);
    expect(jobTypesFor(["findings/FND-000001/finding.md"], ["harness-untrusted"])).toEqual([]);
    expect(jobTypesFor(["crosstest/vectors/x.jsonl"], ["harness-untrusted"])).toEqual([]);
    expect(jobTypesFor(["crosstest/vectors/x.jsonl"], ["harness-untrusted", "crosstest"])).toEqual(["crosstest"]);
  });
  it("charges running jobs their full timeout and finished jobs their runtime", () => {
    const base = { kind: "job", pr: 1, head_sha: SHA1, job_type: "harness-untrusted", author_id: 1, market: "spot", attempt: 1, created_at: "", expires_at: 0, day: "2026-12-10" } as const;
    const jobs: JobRecord[] = [
      { ...base, job_id: "a", state: "RUNNING", started_at: "2026-12-10T10:00:00Z" },
      { ...base, job_id: "b", state: "DONE", started_at: "2026-12-10T10:00:00Z", finished_at: "2026-12-10T10:30:00Z" },
      { ...base, job_id: "c", state: "DONE", day: "2026-12-09", started_at: "2026-12-09T10:00:00Z", finished_at: "2026-12-09T11:00:00Z" },
    ];
    expect(jobHoursUsed(jobs, "2026-12-10")).toBeCloseTo(0.75);
  });
});

describe("dispatcher", () => {
  it("debounces, then launches a Spot VM, streams the tarball and asks the collector for the in_progress check", async () => {
    const { d, calls, jobs } = setup();
    const m = await arrive(d, calls, prEvent());
    expect(calls.sent[0]!.delay).toBe(120);
    const out = await d.handle(m);
    const id = jobId(7, "harness-untrusted", SHA1);
    expect(out).toEqual([`launched:${id}`]);
    expect(calls.quota).toEqual([{ job_id: id, person: 42, job_type: "harness-untrusted", pr: 7, head_sha: SHA1 }]);
    const run = calls.run[0]!;
    expect(run.InstanceMarketOptions?.MarketType).toBe("spot");
    expect(run.LaunchTemplate.LaunchTemplateId).toBe("lt-0abc");
    // The template defines network_interfaces: subnet via NetworkInterfaces, never a top-level SubnetId.
    expect(run).not.toHaveProperty("SubnetId");
    expect(run.NetworkInterfaces).toEqual([{ DeviceIndex: 0, SubnetId: expect.stringMatching(/^subnet-[12]$/), Groups: ["sg-runner"], AssociatePublicIpAddress: false, DeleteOnTermination: true }]);
    expect(run.ClientToken.length).toBeLessThanOrEqual(64);
    expect(run.TagSpecifications[0]!.Tags).toContainEqual({ Key: "shrincs:role", Value: "job" });
    const iid = "i-00000000000000001";
    expect(calls.put).toEqual([{ Key: `jobs/${iid}/input.tar.gz`, size: 1000 }]);
    expect(calls.collector).toEqual([{ type: "job-started", instance_id: iid }]);
    const j = jobs.job(id);
    expect(j).toMatchObject({ state: "RUNNING", instance_id: iid, market: "spot", day: "2026-12-10" });
    expect(Date.parse(j.deadline_at!) - Date.parse(j.started_at!)).toBe(25 * 60_000);
    expect(await jobs.getItem(`instance#${iid}`)).toMatchObject({ target: id });
  });

  it("drops a debounced event that a newer push superseded", async () => {
    const { d, calls } = setup();
    const m1 = await arrive(d, calls, prEvent(SHA1));
    await arrive(d, calls, prEvent(SHA2));
    expect(await d.handle(m1)).toEqual(["superseded"]);
    expect(calls.run).toEqual([]);
    expect(calls.quota).toEqual([]);
  });

  it("cancels the obsolete VM for the old commit on a new push (REQ-585)", async () => {
    const { d, calls, jobs } = setup();
    await d.handle(await arrive(d, calls, prEvent(SHA1)));
    const m2 = await arrive(d, calls, prEvent(SHA2));
    const out = await d.handle(m2);
    expect(out[0]).toBe(`cancelled:${jobId(7, "harness-untrusted", SHA1)}`);
    expect(calls.terminated).toEqual(["i-00000000000000001"]);
    expect(calls.collector).toContainEqual({ instance_id: "i-00000000000000001", outcome: "cancelled", reason: "superseded" });
    expect(jobs.job(jobId(7, "harness-untrusted", SHA1)).state).toBe("CANCELLED");
    expect(jobs.job(jobId(7, "harness-untrusted", SHA2)).state).toBe("RUNNING");
  });

  it("runs nothing when no touched path needs a job", async () => {
    const { d, calls } = setup({ files: [{ filename: "findings/FND-000010/finding.md", status: "added" }, { filename: "findings/FND-000010/evidence/old.py", status: "removed" }] });
    expect(await d.handle(await arrive(d, calls, prEvent()))).toEqual(["no-job"]);
    expect(calls.quota).toEqual([]);
  });

  it("does not run for a T0 author or an exhausted quota without a maintainer approval", async () => {
    const { d, calls, jobs } = setup({ quota: () => ({ allowed: false, reason: "below-entry-bar" }) });
    expect(await d.handle(await arrive(d, calls, prEvent()))).toEqual(["not-eligible:below-entry-bar"]);
    expect(calls.run).toEqual([]);
    expect(await jobs.scanJobs()).toEqual([]);
  });

  it("is idempotent: a redelivered event for a running job launches nothing", async () => {
    const { d, calls } = setup();
    const m = await arrive(d, calls, prEvent());
    await d.handle(m);
    expect(await d.handle(m)).toEqual([`exists:${jobId(7, "harness-untrusted", SHA1)}`]);
    expect(calls.run).toHaveLength(1);
  });

  it("defers when the running-VM cap is full, and drops after the deferral limit", async () => {
    const { d, calls, jobs } = setup();
    for (let i = 0; i < 4; i++) {
      await jobs.putItem({ kind: "job", job_id: `x${i}`, pr: 100 + i, head_sha: SHA1, job_type: "harness-untrusted", author_id: 1, market: "spot", attempt: 1, state: "RUNNING", created_at: "", expires_at: 0, started_at: "2026-12-10T11:00:00Z", day: "2026-12-10" });
    }
    const m = await arrive(d, calls, prEvent());
    expect(await d.handle(m)).toEqual(["deferred:cap-running-vms"]);
    const again = calls.sent.at(-1)!;
    expect(again).toMatchObject({ delay: 300, body: { type: "debounced", deferrals: 1 } });
    expect(calls.quota).toEqual([]);
    expect(await d.handle({ ...(m as any), deferrals: 2 })).toEqual(["dropped:cap-running-vms"]);
  });

  it("defers when the daily job-hours cap would be exceeded", async () => {
    const { d, calls, jobs } = setup();
    await jobs.putItem({ kind: "job", job_id: "big", pr: 1, head_sha: SHA1, job_type: "harness-untrusted", author_id: 1, market: "spot", attempt: 1, state: "DONE", created_at: "", expires_at: 0, day: "2026-12-10", started_at: "2026-12-10T00:00:00Z", finished_at: "2026-12-10T11:55:00Z" });
    d["d"].config.maxJobHoursPerDay = 12;
    expect(await d.handle(await arrive(d, calls, prEvent()))).toEqual(["deferred:cap-job-hours"]);
  });

  it("falls back to on-demand when Spot has no capacity", async () => {
    const { d, calls, jobs } = setup({ spotError: "InsufficientInstanceCapacity" });
    await d.handle(await arrive(d, calls, prEvent()));
    expect(calls.run).toHaveLength(2);
    expect(calls.run[1]!.InstanceMarketOptions).toBeUndefined();
    expect(jobs.job(jobId(7, "harness-untrusted", SHA1)).market).toBe("on-demand");
  });

  it("falls back for every Spot capacity error code", async () => {
    for (const code of ["SpotMaxPriceTooLow", "MaxSpotInstanceCountExceeded", "InsufficientCapacity", "UnfulfillableCapacity"]) {
      const { d, calls } = setup({ spotError: code });
      await d.handle(await arrive(d, calls, prEvent()));
      expect(calls.run, code).toHaveLength(2);
    }
  });

  it("fails loudly on a non-capacity Spot error: no on-demand fallback, job stays QUEUED, SQS message fails", async () => {
    for (const code of ["UnauthorizedOperation", "InvalidParameterCombination", "RequestLimitExceeded"]) {
      const { d, deps, calls, jobs } = setup({ spotError: code });
      const m = await arrive(d, calls, prEvent());
      await expect(d.handle(m), code).rejects.toThrow("no capacity");
      expect(calls.run, code).toHaveLength(1);
      expect(jobs.job(jobId(7, "harness-untrusted", SHA1)).state).toBe("QUEUED");
      expect(await makeHandler(deps)({ Records: [{ messageId: "m9", body: JSON.stringify(m) }] })).toEqual({ batchItemFailures: [{ itemIdentifier: "m9" }] });
      expect(calls.run.every((r) => r.InstanceMarketOptions)).toBe(true);
    }
  });

  it("terminates the VM and reports failure when the tarball exceeds the cap (T-11)", async () => {
    const { d, calls } = setup({ tarball: 2 * 1024 * 1024 });
    expect(await d.handle(await arrive(d, calls, prEvent()))).toEqual(["failed:input-too-large"]);
    expect(calls.terminated).toEqual(["i-00000000000000001"]);
    expect(calls.collector.at(-1)).toEqual({ instance_id: "i-00000000000000001", outcome: "failure", reason: "input-too-large" });
  });

  it("rejects an oversized Content-Length before streaming", async () => {
    const { d, calls } = setup({ contentLength: 5 * 1024 * 1024 });
    expect(await d.handle(await arrive(d, calls, prEvent()))).toEqual(["failed:input-too-large"]);
    expect(calls.put).toEqual([]);
  });

  it("re-runs a Spot-interrupted job once on demand, reusing its check run", async () => {
    const { d, calls, jobs } = setup();
    await d.handle(await arrive(d, calls, prEvent()));
    const id = jobId(7, "harness-untrusted", SHA1);
    await jobs.updateItem(id, { state: "FAILED", requeued: true, reason: "spot-interrupted", check_run_id: 99 });
    expect(await d.handle({ type: "requeue", job_id: id, market: "on-demand" })).toEqual([`launched:${jobId(7, "harness-untrusted", SHA1, 2)}`]);
    expect(calls.run[1]!.InstanceMarketOptions).toBeUndefined();
    expect(calls.quota).toHaveLength(1); // the re-run does not consume quota again
    expect(jobs.job(jobId(7, "harness-untrusted", SHA1, 2))).toMatchObject({ attempt: 2, market: "on-demand", check_run_id: 99, parent_job_id: id });
    expect(await d.handle({ type: "requeue", job_id: id, market: "on-demand" })).toEqual([`exists:${jobId(7, "harness-untrusted", SHA1, 2)}`]);
  });

  it("ignores events that are not job-worthy", async () => {
    const { d } = setup();
    expect(await d.handle({ type: "event", event: prEvent(SHA1, "pull_request.closed") })).toEqual(["ignored"]);
    expect(await d.handle({ type: "event", event: { ...prEvent(), pr: { ...prEvent().pr!, head_sha: "nothex" } } })).toEqual(["ignored"]);
  });

  it("parses bare webhook-ingest events and its own envelopes", () => {
    expect(parseMessage(JSON.stringify(prEvent()))?.type).toBe("event");
    expect(parseMessage(JSON.stringify({ type: "requeue", job_id: "j", market: "on-demand" }))).toEqual({ type: "requeue", job_id: "j", market: "on-demand", deferrals: 0 });
    expect(parseMessage("not json")).toBeUndefined();
  });

  it("the SQS handler reports transient failures per message", async () => {
    const { deps, calls } = setup();
    deps.jobs.putItem = async () => { throw new Error("throttled"); };
    const h = makeHandler(deps);
    const r = await h({ Records: [{ messageId: "m1", body: JSON.stringify(prEvent()) }, { messageId: "m2", body: "garbage" }] });
    expect(r.batchItemFailures).toEqual([{ itemIdentifier: "m1" }]);
    expect(calls.logs).toContain("dispatcher: unparseable message dropped");
  });

  it("limitBytes passes small streams and errors on large ones", async () => {
    let n = 0;
    for await (const c of bytes(10).pipeThrough(limitBytes(10))) n += c.byteLength;
    expect(n).toBe(10);
    await expect((async () => { for await (const _ of bytes(11).pipeThrough(limitBytes(10))) void _; })()).rejects.toThrow(/exceeds/);
  });
});

describe("dispatcher main", () => {
  it("parses configuration", async () => {
    const env: Record<string, string> = Object.fromEntries(REQUIRED_ENV.map((k) => [k, "1"]));
    Object.assign(env, { LAUNCH_TEMPLATES: '{"harness-untrusted":"lt-1"}', RUNNER_SUBNETS: "subnet-a, subnet-b", RUNNER_SECURITY_GROUP_IDS: "sg-1", TARBALL_MAX_MIB: "200", MAX_RUNNING_VMS: "4", MAX_JOB_HOURS_PER_DAY: "40", PUSH_DEBOUNCE_SECONDS: "120" });
    const c = configFromEnv(env);
    expect(c).toMatchObject({ subnets: ["subnet-a", "subnet-b"], securityGroupIds: ["sg-1"],tarballMaxBytes: 200 * 1024 * 1024, enabledJobTypes: ["harness-untrusted"], maxRunningVms: 4 });
    expect(() => configFromEnv({})).toThrow(/missing env/);
  });
});
