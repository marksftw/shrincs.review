// S3-backed DedupStore for webhook-ingest (ADR 5026). Keys, all under `dedup/<sha256(body)>/`:
//   done            — written last, after every route completed (create-only)
//   route/<route>   — one per completed route (create-only)
//   lock            — `{at}` processing lock; older than `lockTtlMs` counts as abandoned (Lambda timeout) and is taken over
// Raw payloads live separately under `audit/` and are write-once (never deleted by webhook-ingest).
// IAM: s3:GetObject, s3:PutObject, s3:DeleteObject on dedup/*, and s3:ListBucket (prefix dedup/) so a missing key reads
// as 404 rather than 403.
import type { ObjectStore } from "../lib/ports.ts";
import type { DedupStore, Route } from "./core.ts";

export const DEDUP_PREFIX = "dedup/";

export class S3Dedup implements DedupStore {
  constructor(
    private readonly store: ObjectStore,
    private readonly bucket: string,
    /** Must exceed the function timeout. */
    private readonly lockTtlMs = 120_000,
    private readonly now: () => number = Date.now,
  ) {}

  private key(h: string, rest: string): string {
    if (!/^[0-9a-f]{64}$/.test(h)) throw new Error("dedup: bad body hash");
    return `${DEDUP_PREFIX}${h}/${rest}`;
  }

  async isDone(h: string): Promise<boolean> {
    return (await this.store.get(this.bucket, this.key(h, "done"))) !== undefined;
  }

  async acquire(h: string): Promise<boolean> {
    const k = this.key(h, "lock");
    const body = JSON.stringify({ at: this.now() });
    if (await this.store.putIfAbsent(this.bucket, k, body, { contentType: "application/json" })) return true;
    const cur = await this.store.get(this.bucket, k);
    let at = 0;
    try {
      at = Number((JSON.parse(cur?.toString("utf8") ?? "{}") as { at?: number }).at) || 0;
    } catch {
      at = 0;
    }
    if (cur !== undefined && this.now() - at < this.lockTtlMs) return false;
    // Abandoned (or vanished between the two calls): take over. A concurrent taker loses the create-only put.
    await this.store.delete(this.bucket, k);
    return this.store.putIfAbsent(this.bucket, k, body, { contentType: "application/json" });
  }

  async release(h: string): Promise<void> {
    await this.store.delete(this.bucket, this.key(h, "lock"));
  }

  async routeDone(h: string, route: Route): Promise<boolean> {
    return (await this.store.get(this.bucket, this.key(h, `route/${route}`))) !== undefined;
  }

  async markRoute(h: string, route: Route): Promise<void> {
    await this.store.putIfAbsent(this.bucket, this.key(h, `route/${route}`), JSON.stringify({ at: this.now() }), { contentType: "application/json" });
  }

  async finish(h: string): Promise<void> {
    await this.store.putIfAbsent(this.bucket, this.key(h, "done"), JSON.stringify({ at: this.now() }), { contentType: "application/json" });
  }
}
