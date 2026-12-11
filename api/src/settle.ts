// Ledger settlement (01 §9, REQ-901–903, REQ-5104). After each import of `main`, recompute the points that the
// published rules (checker `deriveFinding` + `pointsForOutcomes`) assign to every decided finding, and append the
// difference to the ledger: new entries for newly decided outcomes, reversal entries when an outcome changed.
// Entries are never edited or deleted. Runs inside the API so the ledger stays the single source of credit.
import { FOLLOW_UP_SUBJECT_PREFIX, deriveFinding, pointsForOutcomes, reconcileLedger, splitHalfEven, type FindingBundle, type FindingOutcome, type LedgerDraft, type PointsPolicy, type RepoContent } from "@shrincs/checker";
import type { Ctx } from "./context.ts";
import { all, get } from "./db.ts";
import { postLedger } from "./ops.ts";
import { deriveCtx } from "./tasks.ts";

interface LedgerRow {
  seq: number;
  person: number;
  centipoints: number;
  event: string;
  subject: string;
  policy_version: string;
  reverses: number | null;
}

/** Ledger rows in the shape `reconcileLedger` expects (reversals carry `reversal-of:<event>`). */
function postedDrafts(rows: LedgerRow[]): LedgerDraft[] {
  const bySeq = new Map(rows.map((r) => [r.seq, r]));
  return rows.map((r) => {
    const d: LedgerDraft = { person: r.person, centipoints: r.centipoints, event: r.event, subject: r.subject, policy_version: r.policy_version };
    if (r.event === "reversal") {
      const of = r.reverses !== null ? bySeq.get(r.reverses)?.event : undefined;
      d.note = `reversal-of:${of ?? "unknown"}`;
    }
    return d;
  });
}

/** Subjects this settlement owns: finding outcomes. Other events (graph, answers, deliverables) are left alone. */
function isFindingSubject(subject: string): boolean {
  return subject.startsWith("FND-");
}

/** Latest not-yet-reversed row for the reversed (person, event, subject). */
function reversalTarget(rows: LedgerRow[], d: LedgerDraft): number | null {
  const event = d.note?.startsWith("reversal-of:") ? d.note.slice("reversal-of:".length) : undefined;
  const reversed = new Set(rows.map((r) => r.reverses).filter((x): x is number => x !== null));
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i]!;
    if (r.person === d.person && r.subject === d.subject && r.event === event && !reversed.has(r.seq)) return r.seq;
  }
  return null;
}

export function settleLedger(ctx: Ctx, repo: RepoContent, requestId: string): number {
  const dctx = deriveCtx(ctx);
  const outcomes = repo.findings.map((b) => deriveFinding(b, dctx));
  const pp = ctx.policy.points as unknown as PointsPolicy;
  const desired = [...pointsForOutcomes(repo.findings, outcomes, pp, { ctx: dctx }), ...followUpCredit(ctx, repo.findings, outcomes, pp)]
    .filter((d) => isFindingSubject(d.subject));
  const rows = all<LedgerRow>(ctx.db, "SELECT seq, person, centipoints, event, subject, policy_version, reverses FROM ledger ORDER BY seq");
  const posted = postedDrafts(rows).filter((d) => isFindingSubject(d.subject));
  const delta = reconcileLedger(posted, desired, pp.version);
  for (const d of delta) {
    // A reversal must point at the row it reverses, so the next settlement counts it (and never reverses twice).
    const reverses = d.event === "reversal" ? reversalTarget(rows, d) : null;
    postLedger(ctx, { person: d.person, centipoints: d.centipoints, event: d.event, subject: d.subject }, "system:settle", requestId, reverses);
  }
  return delta.length;
}

/**
 * ADR 0033: when a finding written under a follow-up's auto task (synthetic lead-research, subject `LEAD-auto-…`) is
 * accepted, the asker(s) who are not among its authors share `follow_up_credit`. Event `follow-up-credit` is not an
 * accepted output for tiers. Reconciled like any finding entry, so a later reversal of the outcome reverses it too.
 */
export function followUpCredit(ctx: Ctx, bundles: FindingBundle[], outcomes: FindingOutcome[], pp: PointsPolicy): LedgerDraft[] {
  const credit = pp.follow_up_credit ?? 0;
  if (credit <= 0) return [];
  const byId = new Map(bundles.map((b) => [b.finding.data.id, b]));
  const out: LedgerDraft[] = [];
  for (const o of outcomes) {
    if (o.state !== "accepted") continue;
    const f = byId.get(o.id)?.finding.data;
    if (!f || typeof f.task !== "string") continue;
    const t = get<{ subject: string | null; subject_authors: string }>(ctx.db, "SELECT subject, subject_authors FROM tasks WHERE id = ? AND synthetic = 1 AND kind = 'lead-research'", f.task);
    if (!t?.subject?.startsWith(FOLLOW_UP_SUBJECT_PREFIX)) continue;
    const authors = new Set(f.authors ?? []);
    const askers = (JSON.parse(t.subject_authors || "[]") as number[]).filter((a) => !authors.has(a));
    if (askers.length === 0) continue;
    const parts = splitHalfEven(credit, askers.map(() => 1));
    askers.forEach((a, i) => {
      if ((parts[i] ?? 0) > 0) out.push({ person: a, centipoints: parts[i] ?? 0, event: "follow-up-credit", subject: f.id, policy_version: pp.version, note: String(t.subject) });
    });
  }
  return out;
}
