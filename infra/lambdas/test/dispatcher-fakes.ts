// In-memory fakes shared by the dispatcher, result-collector and reaper tests.
import type { JobItem, JobRecord, JobsTablePort, WriteCondition } from "../dispatcher/jobs.ts";

export class FakeJobsTable implements JobsTablePort {
  items = new Map<string, JobItem>();

  async getItem(id: string) {
    const v = this.items.get(id);
    return v ? structuredClone(v) : undefined;
  }
  async putItem(item: JobItem, opts: { ifAbsent?: boolean } = {}) {
    if (opts.ifAbsent && this.items.has(item.job_id)) return false;
    this.items.set(item.job_id, structuredClone(item));
    return true;
  }
  async updateItem(id: string, set: Record<string, unknown>, cond: WriteCondition = {}) {
    const cur = this.items.get(id) as Record<string, unknown> | undefined;
    if (!cur) return false;
    if (cond.state_in && !cond.state_in.includes(cur.state as never)) return false;
    for (const a of cond.attribute_not_exists ?? []) if (cur[a] !== undefined) return false;
    for (const [k, v] of Object.entries(set)) {
      if (v === undefined) delete cur[k];
      else cur[k] = structuredClone(v);
    }
    return true;
  }
  async scanJobs() {
    return [...this.items.values()].filter((i): i is JobRecord => i.kind === "job").map((j) => structuredClone(j));
  }
  job(id: string): JobRecord {
    const j = this.items.get(id);
    if (!j || j.kind !== "job") throw new Error(`no job ${id}`);
    return j;
  }
}

export class Clock {
  constructor(public t: number = Date.parse("2026-12-10T12:00:00Z")) {}
  now = () => new Date(this.t);
  advance(ms: number) {
    this.t += ms;
  }
}
