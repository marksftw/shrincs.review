// reaper (03 §2.3 B "Lifetime & Spot recovery", "Concurrency and cost caps"; T-10; ADR 5033).
// Triggers: schedule (EventBridge), `EC2 Spot Instance Interruption Warning`, `EC2 Instance State-change
// Notification` (shutting-down/terminated). Events only mark the job row; the scheduled pass acts:
//   - RUNNING, instance gone, no result after the grace period: Spot-interrupted first attempt → FAILED+requeued and
//     one re-enqueue with market=on-demand; otherwise ask result-collector to mark the check `failure`;
//   - RUNNING past its deadline: terminate (tag-conditioned) and ask result-collector to mark `timed_out`;
//   - RUNNING without a check run: re-send `job-started` to the collector;
//   - tagged job instances with no RUNNING row (orphans) and any excess over the running-VM cap: terminate.
import { INSTANCE_ID_RE, jobByInstance, type JobRecord } from "../dispatcher/jobs.ts";
import type { Ec2Instance, ReaperDeps } from "./ports.ts";

export interface EventBridgeEvent {
  source?: string;
  "detail-type"?: string;
  detail?: { "instance-id"?: string; state?: string };
}

const ALIVE = new Set(["pending", "running", "stopping", "stopped"]);

function iso(d: Date): string {
  return d.toISOString();
}

export class Reaper {
  constructor(private readonly d: ReaperDeps) {}

  async handle(ev: EventBridgeEvent): Promise<string[]> {
    const type = ev["detail-type"];
    const iid = ev.detail?.["instance-id"];
    if (type === "EC2 Spot Instance Interruption Warning" && iid) return [await this.mark(iid, "spot_interrupted_at")];
    if (type === "EC2 Instance State-change Notification" && iid && (ev.detail?.state === "terminated" || ev.detail?.state === "shutting-down")) {
      return [await this.mark(iid, "terminated_at")];
    }
    return this.sweep();
  }

  private async mark(instanceId: string, field: "spot_interrupted_at" | "terminated_at"): Promise<string> {
    if (!INSTANCE_ID_RE.test(instanceId)) return "ignored";
    const job = await jobByInstance(this.d.jobs, instanceId);
    if (!job) return "unknown-instance";
    const ok = await this.d.jobs.updateItem(job.job_id, { [field]: iso(this.d.now()) }, { state_in: ["RUNNING"], attribute_not_exists: [field] });
    return ok ? `marked:${field}:${job.job_id}` : "no-change";
  }

  private age(at: string | undefined): number {
    return at ? (this.d.now().getTime() - Date.parse(at)) / 1000 : 0;
  }

  async sweep(): Promise<string[]> {
    const out: string[] = [];
    const now = this.d.now();
    const jobs = await this.d.jobs.scanJobs();
    const instances = await this.d.ec2.describeJobInstances();
    const byId = new Map(instances.map((i) => [i.InstanceId, i]));
    const running = jobs.filter((j) => j.state === "RUNNING" && j.instance_id);
    const tracked = new Set<string>();

    for (const j of running) {
      const iid = j.instance_id!;
      const inst = byId.get(iid);
      const alive = !!inst && ALIVE.has(inst.State.Name);
      if (alive) tracked.add(iid);
      if (j.collected_at) continue;
      let terminatedAt = j.terminated_at;
      if (!alive && !terminatedAt) {
        // Missed state-change event (or instance already gone from DescribeInstances).
        terminatedAt = iso(now);
        await this.d.jobs.updateItem(j.job_id, { terminated_at: terminatedAt }, { state_in: ["RUNNING"], attribute_not_exists: ["terminated_at"] });
      }
      if (!alive) {
        if (this.age(terminatedAt) < this.d.config.resultGraceSeconds) continue;
        out.push(await this.gone(j));
        continue;
      }
      if (j.deadline_at && now.getTime() > Date.parse(j.deadline_at)) {
        await this.d.ec2.terminateInstances([iid]);
        await this.d.invokeCollector({ instance_id: iid, outcome: "timed_out", reason: "timeout" });
        tracked.delete(iid);
        out.push(`timed-out:${j.job_id}`);
        continue;
      }
      // Test rows (quarantine) never get a check run, so there is nothing to re-send for them.
      if (j.check_run_id === undefined && !j.test && this.age(j.started_at) > this.d.config.checkGraceSeconds) {
        await this.d.invokeCollector({ type: "job-started", instance_id: iid });
        out.push(`check-resent:${j.job_id}`);
      }
    }

    out.push(...(await this.enforceCap(instances, tracked, running)));
    const aliveCount = instances.filter((i) => ALIVE.has(i.State.Name)).length;
    await this.d.putMetricData([{ MetricName: "RunningVMs", Value: aliveCount, Unit: "Count" }]);
    return out;
  }

  /** Instance gone without a collected result: one on-demand re-run after a Spot interruption, else failure. */
  private async gone(j: JobRecord): Promise<string> {
    const iid = j.instance_id!;
    if (j.spot_interrupted_at && j.market === "spot" && j.attempt === 1 && !j.requeued) {
      const ok = await this.d.jobs.updateItem(j.job_id, { state: "FAILED", requeued: true, reason: "spot-interrupted", finished_at: iso(this.d.now()) },
        { state_in: ["RUNNING"], attribute_not_exists: ["collected_at"] });
      if (!ok) return "no-change";
      await this.d.sqs.sendMessage({ MessageBody: JSON.stringify({ type: "requeue", job_id: j.job_id, market: "on-demand" }), DelaySeconds: 0 });
      return `requeued:${j.job_id}`;
    }
    await this.d.invokeCollector({ instance_id: iid, outcome: "failure", reason: j.spot_interrupted_at ? "spot-interrupted" : "terminated-without-result" });
    return `failed:${j.job_id}`;
  }

  /** Re-check the running-VM cap against EC2 itself (T-10): orphans first, then the newest excess. */
  private async enforceCap(instances: Ec2Instance[], tracked: Set<string>, running: JobRecord[]): Promise<string[]> {
    const out: string[] = [];
    const alive = instances.filter((i) => ALIVE.has(i.State.Name));
    const orphans = alive.filter((i) => !tracked.has(i.InstanceId) && this.age(i.LaunchTime) > this.d.config.orphanGraceSeconds);
    if (orphans.length) {
      await this.d.ec2.terminateInstances(orphans.map((i) => i.InstanceId));
      out.push(...orphans.map((i) => `orphan:${i.InstanceId}`));
    }
    const live = alive.filter((i) => tracked.has(i.InstanceId)).sort((a, b) => Date.parse(a.LaunchTime) - Date.parse(b.LaunchTime));
    const excess = live.slice(this.d.config.maxRunningVms);
    if (excess.length) {
      await this.d.ec2.terminateInstances(excess.map((i) => i.InstanceId));
      for (const i of excess) {
        await this.d.invokeCollector({ instance_id: i.InstanceId, outcome: "failure", reason: "cap-exceeded" });
        const j = running.find((r) => r.instance_id === i.InstanceId);
        out.push(`over-cap:${j?.job_id ?? i.InstanceId}`);
      }
    }
    return out;
  }
}

export function makeHandler(deps: ReaperDeps) {
  const r = new Reaper(deps);
  return async (event: EventBridgeEvent) => {
    const out = await r.handle(event ?? {});
    deps.log("reaper: done", { out });
    return { out };
  };
}
