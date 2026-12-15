// JobsTablePort on the shared lib `ScannableTable` (DynamoDB). `state_in` is enforced by reading the row and
// conditioning the write on the exact state read (optimistic concurrency), because lib `Condition` has no IN.
import type { Item, ScannableTable } from "../lib/ports.ts";
import type { JobItem, JobRecord, JobsTablePort, WriteCondition } from "./jobs.ts";

export class DynamoJobsTable implements JobsTablePort {
  constructor(
    private readonly table: ScannableTable,
    private readonly name: string,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async getItem(id: string): Promise<JobItem | undefined> {
    return (await this.table.get(this.name, { job_id: id })) as JobItem | undefined;
  }

  putItem(item: JobItem, opts: { ifAbsent?: boolean } = {}): Promise<boolean> {
    return this.table.put(this.name, item as unknown as Item, opts.ifAbsent ? { notExists: ["job_id"] } : undefined);
  }

  async updateItem(id: string, set: Record<string, unknown>, cond: WriteCondition = {}): Promise<boolean> {
    const equals: Record<string, unknown> = {};
    if (cond.state_in) {
      const cur = await this.getItem(id);
      const state = cur && "state" in cur ? cur.state : undefined;
      if (!state || !cond.state_in.includes(state)) return false;
      equals.state = state;
    }
    const s: Item = {};
    const remove: string[] = [];
    for (const [k, v] of Object.entries(set)) {
      if (v === undefined) remove.push(k);
      else s[k] = v;
    }
    const r = await this.table.update(this.name, { job_id: id }, { ...(Object.keys(s).length ? { set: s } : {}), ...(remove.length ? { remove } : {}) }, {
      exists: ["job_id"], // never create a row by updating
      ...(cond.attribute_not_exists?.length ? { notExists: cond.attribute_not_exists } : {}),
      ...(Object.keys(equals).length ? { equals } : {}),
    });
    return r !== undefined;
  }

  async scanJobs(): Promise<JobRecord[]> {
    const nowS = Math.floor(this.now().getTime() / 1000);
    // TTL deletion is lazy: filter expired rows here (expires_at 0 means "no TTL" in tests).
    return (await this.table.scan(this.name)).filter((i) => i.kind === "job" && (!(Number(i.expires_at) > 0) || Number(i.expires_at) > nowS)) as unknown as JobRecord[];
  }
}
