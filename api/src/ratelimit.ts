// In-memory token buckets (01 §6.4, policy/rates.yaml). Keys are numeric IDs or keyed hashes of addresses (REQ-1318).
import { ApiError } from "./util.ts";

interface Bucket {
  tokens: number;
  at: number;
}

export class RateLimiter {
  private buckets = new Map<string, Bucket>();

  /** Take one token from a bucket of `capacity` refilled at `perMs` tokens per millisecond. Throws rate-limited. */
  take(key: string, capacity: number, perMs: number, nowMs: number, reason: string): void {
    const b = this.buckets.get(key) ?? { tokens: capacity, at: nowMs };
    const tokens = Math.min(capacity, b.tokens + (nowMs - b.at) * perMs);
    if (tokens < 1) {
      this.buckets.set(key, { tokens, at: nowMs });
      throw new ApiError("rate-limited", reason, Math.max(1, Math.ceil((1 - tokens) / perMs / 1000)));
    }
    this.buckets.set(key, { tokens: tokens - 1, at: nowMs });
    if (this.buckets.size > 100_000) this.gc(nowMs);
  }

  /** Minimum interval between calls (next-task 1 per 10 s). */
  interval(key: string, ms: number, nowMs: number, reason: string): void {
    const b = this.buckets.get(key);
    if (b && nowMs - b.at < ms) throw new ApiError("rate-limited", reason, Math.max(1, Math.ceil((ms - (nowMs - b.at)) / 1000)));
    this.buckets.set(key, { tokens: 0, at: nowMs });
  }

  private gc(nowMs: number): void {
    for (const [k, b] of this.buckets) if (nowMs - b.at > 3_600_000) this.buckets.delete(k);
  }
}
