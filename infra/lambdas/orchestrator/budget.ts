// HARD budget guard for orchestrator model calls (01 REQ-803, §17 row 12; 03 §2.3 C; threat A-10).
//
// Before every model call the caller reserves the call's worst-case cost against three limits at once:
//   (a) the per-run ceiling, (b) the UTC-day allowance, (c) the monthly cap.
// The reservation is ONE all-or-nothing conditional transaction on the ledger, so concurrent or retried runs can
// never push any counter past its limit. After the call the reservation is settled with the actual cost (which may
// be smaller or larger than the reservation). A reservation that is never settled (crash) keeps its worst-case
// amount: the ledger errs on the side of having spent more, never less.
//
// Money is integer micro-USD (µUSD) everywhere so no float rounding can leak spend.

export type Micros = number;

export const usdToMicros = (usd: number): Micros => Math.round(usd * 1_000_000);
export const microsToUsd = (m: Micros): number => m / 1_000_000;

// ---------------------------------------------------------------- ledger port

export interface LedgerKey {
  pk: string;
  sk: string;
}

export type LedgerValue = string | number;
export type LedgerItem = Record<string, LedgerValue>;

/** Conditional operations. A transaction applies all of them or none. */
export type LedgerOp =
  /** Create an item; the condition fails if it already exists. */
  | { op: "create"; key: LedgerKey; item: LedgerItem }
  /** Add `delta` to a numeric field (missing = 0, missing item is created). Fails if `limit` is set and the new value would exceed it. */
  | { op: "add"; key: LedgerKey; field: string; delta: number; limit?: number }
  /** Set fields; fails unless the item exists and `item[field] === from`. */
  | { op: "transition"; key: LedgerKey; field: string; from: string; set: LedgerItem }
  /** Set a numeric field to `value`; fails unless the field is missing or currently `<= notAfter`. */
  | { op: "advance"; key: LedgerKey; field: string; value: number; notAfter: number };

export interface LedgerStore {
  /** All-or-nothing. Resolves `false` when any condition fails (nothing written). Rejects on transport errors. */
  transact(ops: LedgerOp[]): Promise<boolean>;
  get(key: LedgerKey): Promise<LedgerItem | undefined>;
}

/** A `limit` that the op cannot meet even from zero: both adapters refuse it without writing. */
export function impossible(op: LedgerOp): boolean {
  return op.op === "add" && op.limit !== undefined && op.delta > op.limit;
}

/** In-memory ledger with the same conditional semantics as the DynamoDB adapter. For tests and local dry runs. */
export class MemoryLedgerStore implements LedgerStore {
  readonly items = new Map<string, LedgerItem>();
  transactCalls = 0;
  /** Awaited before each transaction is evaluated, so tests can interleave concurrent callers. */
  beforeTransact?: () => Promise<void>;
  /** Make the next N transactions apply but then reject, as a lost response would. */
  loseResponses = 0;

  private k(key: LedgerKey): string {
    return `${key.pk}\u0000${key.sk}`;
  }

  async get(key: LedgerKey): Promise<LedgerItem | undefined> {
    const v = this.items.get(this.k(key));
    return v ? { ...v } : undefined;
  }

  async transact(ops: LedgerOp[]): Promise<boolean> {
    if (this.beforeTransact) await this.beforeTransact();
    this.transactCalls++;
    // Evaluate every condition against the current state, then apply: nothing awaits in between (atomic in JS).
    const keys = new Set<string>();
    for (const op of ops) {
      const k = this.k(op.key);
      if (keys.has(k)) throw new Error("ledger: two operations on one item in a transaction");
      keys.add(k);
      if (impossible(op)) return false;
      const cur = this.items.get(k);
      switch (op.op) {
        case "create":
          if (cur) return false;
          break;
        case "add": {
          const v = Number(cur?.[op.field] ?? 0);
          if (op.limit !== undefined && v + op.delta > op.limit) return false;
          break;
        }
        case "transition":
          if (!cur || cur[op.field] !== op.from) return false;
          break;
        case "advance": {
          const v = cur?.[op.field];
          if (v !== undefined && Number(v) > op.notAfter) return false;
          break;
        }
      }
    }
    for (const op of ops) {
      const k = this.k(op.key);
      const cur = { ...(this.items.get(k) ?? { pk: op.key.pk, sk: op.key.sk }) };
      switch (op.op) {
        case "create":
          this.items.set(k, { ...op.item, pk: op.key.pk, sk: op.key.sk });
          continue;
        case "add":
          cur[op.field] = Number(cur[op.field] ?? 0) + op.delta;
          break;
        case "transition":
          Object.assign(cur, op.set);
          break;
        case "advance":
          cur[op.field] = op.value;
          break;
      }
      this.items.set(k, cur);
    }
    if (this.loseResponses > 0) {
      this.loseResponses--;
      throw new Error("ledger: response lost (simulated)");
    }
    return true;
  }
}

// ---------------------------------------------------------------- guard

export interface BudgetLimits {
  monthlyCap: Micros;
  dailyAllowance: Micros;
  runCeiling: Micros;
}

export function budgetLimits(b: { monthly_cap_usd: number; per_run_divisor: number; daily_allowance_usd: number }): BudgetLimits {
  const monthlyCap = usdToMicros(b.monthly_cap_usd);
  return { monthlyCap, dailyAllowance: usdToMicros(b.daily_allowance_usd), runCeiling: Math.floor(monthlyCap / b.per_run_divisor) };
}

export type RefusalReason = "run-ceiling" | "daily-allowance" | "monthly-cap" | "duplicate-call" | "invalid-amount" | "ledger-unavailable" | "contention";

export interface Reservation {
  runId: string;
  callId: string;
  amount: Micros;
  month: string;
  day: string;
}

export type ReserveResult = { ok: true; reservation: Reservation } | { ok: false; reason: RefusalReason };

export interface Usage {
  month: Micros;
  day: Micros;
  run: Micros;
}

const ID_RE = /^[A-Za-z0-9._-]{1,100}$/;

export const ledgerKeys = {
  month: (m: string): LedgerKey => ({ pk: `budget#month#${m}`, sk: "total" }),
  day: (d: string): LedgerKey => ({ pk: `budget#day#${d}`, sk: "total" }),
  run: (r: string): LedgerKey => ({ pk: `budget#run#${r}`, sk: "total" }),
  call: (r: string, c: string): LedgerKey => ({ pk: `budget#run#${r}`, sk: `call#${c}` }),
};

export class BudgetGuard {
  constructor(
    private readonly store: LedgerStore,
    readonly limits: BudgetLimits,
    private readonly now: () => Date,
    /** Unique per invocation: tells "my lost-response retry" apart from "another invocation reusing the call ID". */
    private readonly nonce: string,
  ) {}

  /** Reserve `amount` µUSD for one model call. The call MUST NOT be made unless this returns ok. */
  async reserve(runId: string, callId: string, amount: Micros): Promise<ReserveResult> {
    if (!Number.isSafeInteger(amount) || amount <= 0) return { ok: false, reason: "invalid-amount" };
    if (!ID_RE.test(runId) || !ID_RE.test(callId)) return { ok: false, reason: "invalid-amount" };
    if (amount > this.limits.runCeiling) return { ok: false, reason: "run-ceiling" };
    if (amount > this.limits.dailyAllowance) return { ok: false, reason: "daily-allowance" };
    if (amount > this.limits.monthlyCap) return { ok: false, reason: "monthly-cap" };
    const iso = this.now().toISOString();
    const month = iso.slice(0, 7);
    const day = iso.slice(0, 10);
    const reservation: Reservation = { runId, callId, amount, month, day };
    const ops: LedgerOp[] = [
      { op: "create", key: ledgerKeys.call(runId, callId), item: { state: "reserved", amount, month, day, nonce: this.nonce, at: iso } },
      { op: "add", key: ledgerKeys.run(runId), field: "committed", delta: amount, limit: this.limits.runCeiling },
      { op: "add", key: ledgerKeys.day(day), field: "committed", delta: amount, limit: this.limits.dailyAllowance },
      { op: "add", key: ledgerKeys.month(month), field: "committed", delta: amount, limit: this.limits.monthlyCap },
    ];
    for (let attempt = 0; attempt < 4; attempt++) {
      let ok: boolean;
      try {
        ok = await this.store.transact(ops);
      } catch {
        // The write may or may not have happened. Look before deciding; never assume it failed.
        ok = false;
      }
      if (ok) return { ok: true, reservation };
      let existing: LedgerItem | undefined;
      let counters: Usage;
      try {
        existing = await this.store.get(ledgerKeys.call(runId, callId));
        counters = await this.read(runId, month, day);
      } catch {
        return { ok: false, reason: "ledger-unavailable" };
      }
      if (existing) {
        if (existing.nonce === this.nonce && existing.state === "reserved" && existing.amount === amount) return { ok: true, reservation };
        return { ok: false, reason: "duplicate-call" };
      }
      if (counters.run + amount > this.limits.runCeiling) return { ok: false, reason: "run-ceiling" };
      if (counters.day + amount > this.limits.dailyAllowance) return { ok: false, reason: "daily-allowance" };
      if (counters.month + amount > this.limits.monthlyCap) return { ok: false, reason: "monthly-cap" };
      // A condition failed but nothing visible explains it (a concurrent writer moved between our two reads): retry.
    }
    return { ok: false, reason: "contention" };
  }

  /**
   * Replace the reservation with the actual cost. Idempotent: a second settle of the same reservation is a no-op.
   * Settlement is never refused — real spend must always be recorded, even above the limits.
   */
  async settle(r: Reservation, actual: Micros): Promise<{ settled: boolean; overrun: Micros }> {
    if (!Number.isSafeInteger(actual) || actual < 0) throw new Error("budget: actual cost must be a non-negative integer of µUSD");
    const delta = actual - r.amount;
    const ops: LedgerOp[] = [
      { op: "transition", key: ledgerKeys.call(r.runId, r.callId), field: "state", from: "reserved", set: { state: "settled", actual, settled_at: this.now().toISOString() } },
      { op: "add", key: ledgerKeys.run(r.runId), field: "committed", delta },
      { op: "add", key: ledgerKeys.day(r.day), field: "committed", delta },
      { op: "add", key: ledgerKeys.month(r.month), field: "committed", delta },
    ];
    const overrun = Math.max(0, delta);
    for (let attempt = 0; attempt < 4; attempt++) {
      let ok = false;
      try {
        ok = await this.store.transact(ops);
      } catch {
        ok = false;
      }
      if (ok) return { settled: true, overrun };
      const item = await this.store.get(ledgerKeys.call(r.runId, r.callId)).catch(() => undefined);
      if (item?.state === "settled") return { settled: false, overrun }; // already settled (retry or lost response)
    }
    // Could not settle: the worst-case reservation stays booked, which over-counts and is safe.
    return { settled: false, overrun };
  }

  async read(runId: string, month?: string, day?: string): Promise<Usage> {
    const iso = this.now().toISOString();
    const n = (i: LedgerItem | undefined) => Number(i?.committed ?? 0);
    return {
      run: n(await this.store.get(ledgerKeys.run(runId))),
      day: n(await this.store.get(ledgerKeys.day(day ?? iso.slice(0, 10)))),
      month: n(await this.store.get(ledgerKeys.month(month ?? iso.slice(0, 7)))),
    };
  }
}
