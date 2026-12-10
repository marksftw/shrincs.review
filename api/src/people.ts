// People, tiers (01 §2.3, policy/tiers.yaml), probation, limits, conflicts and badges.
import type { Tier } from "@shrincs/checker";
import type { Ctx } from "./context.ts";
import { all, get, run } from "./db.ts";
import type { Viewer } from "./github.ts";
import { ApiError, DAY, TIER_RANK, iso, parseJson, utcDay } from "./util.ts";
import { getControl } from "./controls.ts";

export interface PersonRow {
  id: number;
  login: string;
  created_at: string;
  tier: string;
  tier_inputs: string;
  tier_checked_at: string | null;
  employers: string;
  funders: string;
  author_ties: string | null;
  profile_declared: number;
  capability: string;
  cooldown_until: string | null;
  probation_started: string | null;
  suspended_reason: string | null;
  updated_at: string;
}

export interface Capability {
  tracks: string[];
  tools: string[];
  time_budget_minutes?: number;
  languages?: string[];
}

export const ACCEPTED_EVENTS = new Set([
  "finding-accepted", "review-matched", "refutation-correct", "failed-refutation-accepted", "null-result-accepted",
  "proof-accepted", "proof-recheck-accepted", "vectors-accepted", "adapter-accepted", "model-accepted",
  "explainer-approved", "graph-accepted", "answer-accepted",
]);

export function personRow(ctx: Ctx, id: number): PersonRow | undefined {
  return get<PersonRow>(ctx.db, "SELECT * FROM people WHERE id = ?", id);
}

export function requirePerson(ctx: Ctx, id: number): PersonRow {
  const p = personRow(ctx, id);
  if (!p) throw new ApiError("unauthenticated", "unknown-person");
  return p;
}

export function isMaintainer(ctx: Ctx, id: number): boolean {
  return ctx.governance.maintainers.some((m) => m.id === id);
}

export function isBadge(ctx: Ctx, id: number): boolean {
  return ctx.governance.badges.some((b) => b.id === id && !b.revoked);
}

/** Listed in the conflicts register as SHRINCS author/affiliate/funder (REQ-204), or self-declared ties. */
export function isConflicted(ctx: Ctx, p: PersonRow): boolean {
  if (ctx.governance.conflicts.some((c) => c.id === p.id || (c.login && c.login.toLowerCase() === p.login.toLowerCase()))) return true;
  return !!p.author_ties && p.author_ties.trim() !== "";
}

/** Entry bar (C28) from public GitHub data only. */
export function entryBar(ctx: Ctx, viewer: Viewer, now: Date): { meets: boolean; inputs: Record<string, number | string | boolean> } {
  const bar = ctx.policy.tiers.entry_bar as { account_age_days: number; min_contributions: number; min_distinct_months: number; window_days: [number, number] };
  const ageDays = Math.floor((now.getTime() - new Date(viewer.createdAt).getTime()) / DAY);
  const windowStart = new Date(now.getTime() - bar.window_days[1] * DAY).toISOString().slice(0, 7);
  let total = 0;
  let months = 0;
  for (const [month, n] of Object.entries(viewer.contributionsByMonth)) {
    if (month < windowStart || n <= 0) continue;
    total += n;
    months++;
  }
  const meets = ageDays >= bar.account_age_days && total >= bar.min_contributions && months >= bar.min_distinct_months;
  return { meets, inputs: { account_age_days: ageDays, contributions: total, distinct_months: months, window_days: bar.window_days[1], entry_bar_met: meets } };
}

/** Project-record inputs for T2/T3 (01 §2.3). */
export function projectInputs(ctx: Ctx, id: number, now: Date): Record<string, number | boolean> {
  const since30 = iso(new Date(now.getTime() - 30 * DAY));
  const entries = all<{ seq: number; event: string; centipoints: number; at: string; reverses: number | null }>(
    ctx.db, "SELECT seq, event, centipoints, at, reverses FROM ledger WHERE person = ?", id,
  );
  const reversed = new Set(entries.filter((e) => e.reverses !== null).map((e) => e.reverses));
  const accepted = entries.filter((e) => ACCEPTED_EVENTS.has(e.event) && e.centipoints > 0 && !reversed.has(e.seq));
  const acceptedDays = new Set(accepted.map((e) => utcDay(e.at))).size;
  const recentReversal = entries.some((e) => e.event === "reversal" && e.at >= since30);
  const reviews = all<{ matched: number | null; at: string; violation: number }>(ctx.db, "SELECT matched, at, violation FROM review_history WHERE reviewer = ?", id);
  const decided = reviews.filter((r) => r.matched !== null);
  const matched = decided.filter((r) => r.matched === 1);
  const points = entries.reduce((s, e) => s + e.centipoints, 0);
  const refuted = entries.filter((e) => e.event === "finding-refuted").length;
  const findingsAccepted = entries.filter((e) => e.event === "finding-accepted" && !reversed.has(e.seq)).length;
  return {
    accepted_outputs: accepted.length,
    accepted_distinct_days: acceptedDays,
    reversal_last_30d: recentReversal,
    matched_reviews: matched.length,
    matched_distinct_days: new Set(matched.map((r) => utcDay(r.at))).size,
    match_rate: decided.length ? Math.round((matched.length / decided.length) * 1000) / 1000 : 0,
    independence_violations: reviews.filter((r) => r.violation === 1).length,
    centipoints: points,
    findings_refuted: refuted,
    findings_accepted: findingsAccepted,
  };
}

interface TierSpec { accepted_outputs?: number; distinct_days?: number; matched_reviews?: number; match_rate?: number }

export function computeTier(ctx: Ctx, entryMet: boolean, inputs: Record<string, number | boolean>): Tier {
  if (!entryMet) return "T0";
  const t2 = ctx.policy.tiers.tiers.T2 as unknown as TierSpec;
  const t3 = ctx.policy.tiers.tiers.T3 as unknown as TierSpec;
  const isT2 = Number(inputs.accepted_outputs) >= (t2.accepted_outputs ?? 10) && Number(inputs.accepted_distinct_days) >= (t2.distinct_days ?? 3) && !inputs.reversal_last_30d;
  if (!isT2) return "T1";
  const isT3 = Number(inputs.matched_reviews) >= (t3.matched_reviews ?? 30) && Number(inputs.matched_distinct_days) >= (t3.distinct_days ?? 7)
    && Number(inputs.match_rate) >= (t3.match_rate ?? 0.8) && Number(inputs.independence_violations) === 0;
  return isT3 ? "T3" : "T2";
}

/** Tier override from governance files (REQ-206) or an admin control, latest wins. */
export function tierOverride(ctx: Ctx, id: number): Tier | null {
  const ctl = getControl<{ tier: Tier }>(ctx, `tier:${id}`);
  if (ctl) return ctl.value.tier;
  const files = ctx.governance.tier_overrides.filter((o) => o.id === id).sort((a, b) => a.date.localeCompare(b.date));
  return files.length ? (files[files.length - 1]?.tier ?? null) : null;
}

/** Recompute and store the tier; returns [old, new]. Caller writes the audit entry. */
export function refreshTier(ctx: Ctx, id: number, entryInputs?: Record<string, number | string | boolean>): { prior: string; tier: Tier; inputs: Record<string, unknown> } {
  const p = requirePerson(ctx, id);
  const now = ctx.now();
  const stored = parseJson<Record<string, number | string | boolean>>(p.tier_inputs, {});
  const entry = entryInputs ?? stored;
  const proj = projectInputs(ctx, id, now);
  let tier = computeTier(ctx, entry.entry_bar_met === true, proj);
  const override = tierOverride(ctx, id);
  if (override) tier = override;
  const inputs = { ...entry, ...proj, override: override ?? false };
  run(ctx.db, "UPDATE people SET tier = ?, tier_inputs = ?, tier_checked_at = ?, updated_at = ? WHERE id = ?", tier, JSON.stringify(inputs), iso(now), iso(now), id);
  return { prior: p.tier, tier, inputs };
}

/** Tier used for eligibility: badge holders and maintainers rank as T3 (01 §2.3). */
export function effectiveTier(ctx: Ctx, p: PersonRow): Tier {
  if ((isBadge(ctx, p.id) || isMaintainer(ctx, p.id)) && (TIER_RANK[p.tier] ?? 0) < 3) return "T3";
  return p.tier as Tier;
}

export function limitsKey(ctx: Ctx, p: PersonRow): string {
  if (isMaintainer(ctx, p.id)) return "M";
  if (isBadge(ctx, p.id)) return "E";
  return effectiveTier(ctx, p);
}

/** Probation guard (01 §2.3): finding-producing leases pause for 7 days or until 4 matched reviews. */
export function probation(ctx: Ctx, p: PersonRow): { on: boolean; until: string | null } {
  const pol = ctx.policy.tiers.probation as { points_below: number; refuted_findings_min: number; acceptance_rate_below: number; pause_days: number; or_matched_reviews: number };
  if (p.tier !== "T1") return { on: false, until: null };
  const now = ctx.now();
  const inp = projectInputs(ctx, p.id, now);
  const refuted = Number(inp.findings_refuted);
  const accepted = Number(inp.findings_accepted);
  const rate = refuted + accepted > 0 ? accepted / (refuted + accepted) : 1;
  const condition = Number(inp.centipoints) < pol.points_below || (refuted >= pol.refuted_findings_min && rate < pol.acceptance_rate_below);
  let started = p.probation_started;
  if (started) {
    const until = new Date(new Date(started).getTime() + pol.pause_days * DAY);
    const matchedSince = get<{ n: number }>(ctx.db, "SELECT COUNT(*) AS n FROM review_history WHERE reviewer = ? AND matched = 1 AND at >= ?", p.id, started)?.n ?? 0;
    if (now < until && matchedSince < pol.or_matched_reviews) return { on: true, until: iso(until) };
    // Period over: a new trigger needs a new refutation after the period ended.
    const newer = get<{ n: number }>(ctx.db, "SELECT COUNT(*) AS n FROM ledger WHERE person = ? AND event = 'finding-refuted' AND at > ?", p.id, iso(until))?.n ?? 0;
    if (!(condition && newer > 0)) return { on: false, until: null };
    started = null;
  }
  if (condition && !started) {
    run(ctx.db, "UPDATE people SET probation_started = ? WHERE id = ?", iso(now), p.id);
    return { on: true, until: iso(new Date(now.getTime() + pol.pause_days * DAY)) };
  }
  return { on: false, until: null };
}

export interface Limits {
  leases: number;
  open_prs: number;
  submissions_per_day: number | null;
  lease_penalty: boolean;
}

/** Per-tier limits, admin caps and REQ-216 hoarding penalty. */
export function limits(ctx: Ctx, p: PersonRow): Limits {
  const key = limitsKey(ctx, p);
  const base = ctx.policy.tiers.tiers[key] ?? { leases: 0, open_prs: 0, submissions_per_day: 0 };
  let leases = base.leases;
  const tierCap = getControl<{ leases?: number }>(ctx, `cap:tier:${key}`);
  if (tierCap?.value.leases !== undefined) leases = Math.min(leases, tierCap.value.leases);
  const personCap = getControl<{ leases?: number }>(ctx, `cap:person:${p.id}`);
  if (personCap?.value.leases !== undefined) leases = personCap.value.leases;
  const h = ctx.policy.leases.hoarding;
  const since = iso(new Date(ctx.now().getTime() - h.slot_penalty_days * DAY));
  const expiries = get<{ n: number }>(ctx.db, "SELECT COUNT(*) AS n FROM leases WHERE holder = ? AND state = 'expired' AND ended_at >= ?", p.id, since)?.n ?? 0;
  const releases = get<{ n: number }>(ctx.db, "SELECT COUNT(*) AS n FROM leases WHERE holder = ? AND state = 'released' AND release_reason != 'submitted' AND ended_at >= ?", p.id, since)?.n ?? 0;
  const penalty = expiries > h.expiries_per_7d || releases > h.non_submitted_releases_per_7d;
  if (penalty && leases > 0) leases = Math.max(h.min_slots, leases - 1);
  return { leases, open_prs: base.open_prs, submissions_per_day: base.submissions_per_day, lease_penalty: penalty };
}

export function upsertFromViewer(ctx: Ctx, v: Viewer): { person: PersonRow; created: boolean } {
  const now = iso(ctx.now());
  const existing = personRow(ctx, v.databaseId);
  if (existing) {
    run(ctx.db, "UPDATE people SET login = ?, created_at = ?, updated_at = ? WHERE id = ?", v.login, v.createdAt, now, v.databaseId);
  } else {
    run(ctx.db, "INSERT INTO people (id, login, created_at, updated_at) VALUES (?, ?, ?, ?)", v.databaseId, v.login, v.createdAt, now);
  }
  return { person: requirePerson(ctx, v.databaseId), created: !existing };
}

export function publicPerson(ctx: Ctx, p: PersonRow) {
  return {
    id: p.id,
    login: p.login,
    tier: p.tier as Tier,
    tier_inputs: parseJson<Record<string, number | string | boolean>>(p.tier_inputs, {}),
    badge: isBadge(ctx, p.id),
    maintainer: isMaintainer(ctx, p.id),
    employers: parseJson<string[]>(p.employers, []),
    funders: parseJson<string[]>(p.funders, []),
    probation: p.probation_started !== null && probation(ctx, p).on,
  };
}
