// Public queue snapshot and HMAC internal reads for hygiene (approver involvement, REQ-813/REQ-755) and the
// orchestrator (reassignable leases, 01 §8.4). Also the sweeper-driven lease release on `pr.closed` (§7.5).
// Route wiring is in app.ts; shapes are documented in docs/adr/5014-internal-approvals-reassignable-queue.md.
import { appendAudit } from "./audit.ts";
import type { Ctx } from "./context.ts";
import { clusters, mode } from "./controls.ts";
import { all, get, run } from "./db.ts";
import { leaseRow, type LeaseRow } from "./leases.ts";
import { effectiveTier, isConflicted, isMaintainer, type PersonRow } from "./people.ts";
import { UNBOUNDED, liveState, slotCounts, type TaskRow } from "./tasks.ts";
import { ApiError, DAY, iso, parseJson } from "./util.ts";

// ---- GET /api/v1/queue ----------------------------------------------------------------------------------

export interface QueueKind {
  kind: string;
  open_tasks: number;
  /** Free slots on open bounded tasks. */
  open_slots: number;
  /** Open tasks with unbounded slots (e.g. unsolicited-finding). */
  unbounded_tasks: number;
}

export function queueSnapshot(ctx: Ctx): { generated_at: string; mode: string; open_tasks: number; open_slots: number; active_leases: number; kinds: QueueKind[] } {
  const now = iso(ctx.now());
  const byKind = new Map<string, QueueKind>();
  for (const t of all<TaskRow>(ctx.db, "SELECT * FROM tasks ORDER BY id")) {
    const counts = slotCounts(ctx, t.id);
    if (liveState(ctx, t, counts) !== "open" || t.available_at > now) continue;
    const k = byKind.get(t.kind) ?? { kind: t.kind, open_tasks: 0, open_slots: 0, unbounded_tasks: 0 };
    k.open_tasks++;
    if (t.slots === UNBOUNDED) k.unbounded_tasks++;
    else k.open_slots += Math.max(0, t.slots - counts.active - counts.fulfilled);
    byKind.set(t.kind, k);
  }
  const kinds = [...byKind.values()].sort((a, b) => (a.kind < b.kind ? -1 : 1));
  const active = get<{ n: number }>(ctx.db, "SELECT COUNT(*) AS n FROM leases WHERE state = 'active'")?.n ?? 0;
  return {
    generated_at: now, mode: mode(ctx), open_tasks: kinds.reduce((s, k) => s + k.open_tasks, 0), open_slots: kinds.reduce((s, k) => s + k.open_slots, 0),
    active_leases: active, kinds,
  };
}

// ---- POST /internal/approvals/involvement -------------------------------------------------------------

export interface Involvement {
  user_id: number;
  known: boolean;
  tier: string;
  maintainer: boolean;
  involved: boolean;
  reasons: string[];
}

const ints = (v: unknown, field: string, max: number, min = 0): number[] => {
  if (v === undefined && min === 0) return [];
  if (!Array.isArray(v) || v.length < min || v.length > max || !v.every((x) => Number.isInteger(x) && x > 0)) throw new ApiError("invalid-input", `${field} must be 1..${max} positive integers`);
  return [...new Set(v as number[])];
};

/**
 * For each approver: effective tier and whether they are involved in the PR (REQ-203 own/co-authored work, REQ-593
 * exclusions applied to the PR's authors). Unknown people are T0 and not involved (they cannot count anyway).
 */
export function approverInvolvement(ctx: Ctx, body: Record<string, unknown>): { pr: number; authors: number[]; approvers: Involvement[] } {
  const pr = body.pr;
  const author = body.author;
  if (!Number.isInteger(pr) || (pr as number) <= 0) throw new ApiError("invalid-input", "pr");
  if (!Number.isInteger(author) || (author as number) <= 0) throw new ApiError("invalid-input", "author");
  const approvers = ints(body.approvers, "approvers", 50, 1);
  const authors = [...new Set([author as number, ...ints(body.co_authors, "co_authors", 50)])];
  const prRow = get<{ author: number; lease: string | null }>(ctx.db, "SELECT author, lease FROM prs WHERE pr = ?", pr as number);
  if (prRow && !authors.includes(prRow.author)) authors.push(prRow.author);
  // Holders of leases linked to this PR worked on it (REQ-203 "authored or co-authored").
  const holders = new Set(all<{ holder: number }>(ctx.db,
    "SELECT DISTINCT l.holder FROM leases l WHERE l.id IN (SELECT lease FROM submissions WHERE pr = ?) OR l.id = ?", pr as number, prRow?.lease ?? "").map((r) => r.holder));
  const authorRows = authors.map((a) => get<PersonRow>(ctx.db, "SELECT * FROM people WHERE id = ?", a)).filter((x): x is PersonRow => !!x);
  const authorSlugs = new Set(authorRows.flatMap((a) => [...parseJson<string[]>(a.employers, []), ...parseJson<string[]>(a.funders, [])]));
  const since = iso(new Date(ctx.now().getTime() - 30 * DAY));
  const flagged = clusters(ctx);
  const out = approvers.map((id): Involvement => {
    const p = get<PersonRow>(ctx.db, "SELECT * FROM people WHERE id = ?", id);
    const reasons: string[] = [];
    if (authors.includes(id)) reasons.push("author");
    if (holders.has(id)) reasons.push("lease-holder");
    if (p) {
      const slugs = [...parseJson<string[]>(p.employers, []), ...parseJson<string[]>(p.funders, [])];
      if (slugs.some((s) => authorSlugs.has(s))) reasons.push("shared-employer-or-funder");
      if (isConflicted(ctx, p)) reasons.push("conflicts-register");
      if (p.suspended_reason) reasons.push("suspended");
      for (const a of authors) {
        if (a === id) continue;
        const n = get<{ n: number }>(ctx.db, "SELECT COUNT(DISTINCT subject) AS n FROM review_history WHERE reviewer = ? AND author = ? AND at >= ?", id, a, since)?.n ?? 0;
        if (n >= 2) {
          reasons.push("reviewed-author-twice-in-30d");
          break;
        }
      }
      if (flagged.some((m) => m.includes(id) && authors.some((a) => a !== id && m.includes(a)))) reasons.push("flagged-cluster");
    }
    return { user_id: id, known: !!p, tier: p ? effectiveTier(ctx, p) : "T0", maintainer: isMaintainer(ctx, id), involved: reasons.length > 0, reasons };
  });
  return { pr: pr as number, authors, approvers: out };
}

// ---- GET /internal/leases/reassignable ----------------------------------------------------------------

export const REASSIGNABLE_MAX = 500;

export function reassignableLeases(ctx: Ctx, q: { after?: string; limit?: string }): { leases: Record<string, unknown>[]; next_after: string | null } {
  const limit = q.limit === undefined ? 100 : Number(q.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > REASSIGNABLE_MAX) throw new ApiError("invalid-input", `limit must be 1..${REASSIGNABLE_MAX}`);
  const after = q.after ?? "";
  if (after && !/^[A-Z]+-\d{1,12}$/.test(after)) throw new ApiError("invalid-input", "after");
  const rows = all<LeaseRow>(ctx.db,
    "SELECT * FROM leases WHERE state IN ('expired','released') AND reassigned_at IS NULL AND id > ? ORDER BY id LIMIT ?", after, limit + 1);
  const page = rows.slice(0, limit);
  return {
    leases: page.map((l) => ({ id: l.id, task: l.task, slot: l.slot, kind: l.kind, state: l.state, reassigned: false, release_reason: l.release_reason, ended_at: l.ended_at })),
    next_after: rows.length > limit ? (page[page.length - 1]?.id ?? null) : null,
  };
}

// ---- pr.closed lease release (sweeper, §7.5) ----------------------------------------------------------

/** Release the lease linked to a closed PR with the sweeper's reason code. Idempotent; no-op when not active. */
export function releaseOnClose(ctx: Ctx, pr: number, ev: Record<string, unknown>, requestId: string): Record<string, unknown> | null {
  const code = ev.lease_release;
  if (code === undefined) return null;
  if (typeof code !== "string" || !ctx.policy.leases.release_reasons.includes(code)) throw new ApiError("invalid-input", `lease_release must be one of ${ctx.policy.leases.release_reasons.join(",")}`);
  const closeReason = typeof ev.reason === "string" ? ev.reason.slice(0, 200) : null;
  let id = typeof ev.lease === "string" ? ev.lease : null;
  id ??= get<{ lease: string | null }>(ctx.db, "SELECT lease FROM prs WHERE pr = ?", pr)?.lease ?? null;
  id ??= get<{ lease: string }>(ctx.db, "SELECT lease FROM submissions WHERE pr = ? ORDER BY at DESC LIMIT 1", pr)?.lease ?? null;
  if (!id) return { lease: null, released: false, reason: "no-linked-lease" };
  const l = leaseRow(ctx, id);
  if (!l) return { lease: id, released: false, reason: "not-found" };
  if (l.state !== "active") return { lease: id, released: false, reason: `lease-${l.state}` };
  const now = iso(ctx.now());
  run(ctx.db, "UPDATE leases SET state = 'released', release_reason = ?, ended_at = ? WHERE id = ?", code, now, id);
  appendAudit(ctx.db, {
    at: now, actor: "internal:webhook", op: "lease.release", object: id, prior_state: "active", new_state: "released", reason: code, request_id: requestId,
    data: { ended_at: now, release_reason: code, pr, close_reason: closeReason },
  });
  return { lease: id, released: true, release_reason: code, close_reason: closeReason };
}
