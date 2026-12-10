// Derived status (REQ-311, REQ-411, REQ-5101, REQ-1108). Pure functions over merged records + policy.
// CONTRACT: signatures here are shared with site/ and api/. The checker work package owns the bodies.
import type {
  FindingBundle, FindingState, NodeStatus, RecordFile, ReviewFrontMatter, Severity, Tier, CommonFrontMatter,
  GraveyardKind, GraveyardReason, RepoContent,
} from "./model.ts";
import type { Policy } from "./policy.ts";

export interface ReviewerInfo {
  tier: Tier;
  badge: boolean;
  employers?: string[];
  funders?: string[];
}

export interface DeriveContext {
  policy: Policy;
  /** Reviewer facts keyed by numeric GitHub ID. Unknown IDs are treated as T1 without badge. */
  people: (id: number) => ReviewerInfo;
  now: Date;
  /** Count of initial-cohort review leases still active for a finding (wait barrier, §5.11 step 1). */
  activeReviewLeases?: (findingId: string) => number;
  /** Whether escalation slots for the round have closed (expired or submitted). */
  escalationClosed?: (findingId: string, round: number) => boolean;
  /** Finding IDs whose PR is merged. Findings in the repo are merged by definition; intake comes from the API. */
}

export interface CountedReview {
  id: string;
  verdict: ReviewFrontMatter["verdict"];
  duplicate_of?: string;
  level?: Severity;
  counted: boolean;
  reason?: string; // why not counted: wrong-round, self-review, duplicate-reviewer, autopilot-badge, ...
  reviewer: number;
  tier: Tier;
  badge: boolean;
  human_badge: boolean; // badge holder reviewing supervised/manual with confirmation (REQ-512)
}

export interface FindingOutcome {
  id: string;
  state: FindingState;
  verified_severity: Severity | null;
  claimed_severity: Severity;
  review_round: number;
  reviews: CountedReview[];
  support: number;
  refute: number;
  duplicate: Record<string, number>;
  quorum_needed: number;
  badge_needed: boolean;
  badge_met: boolean;
  duplicate_of?: string;
  rescope_proposed: boolean;
  rule_version: string;
  /** Human-readable explanation of which rule step decided the state. */
  explanation: string;
}

export interface DerivedGraveyardEntry {
  id: string; // GRV-auto-<subject> for derived entries, GRV-nnnnnn for submitted
  kind: GraveyardKind;
  subject: string;
  reason_code: GraveyardReason;
  derived: boolean;
  authors: number[];
  summary: string;
  at: string;
}

const RANK: Record<Severity, number> = { informational: 0, low: 1, medium: 2, high: 3, critical: 4 };
export function severityRank(s: Severity): number {
  return RANK[s];
}

/**
 * Compute a finding's state and verified severity from its merged records (§4.2, §5.11).
 * PLACEHOLDER BODY: the checker work package replaces this with the full outcome rule.
 */
export function deriveFinding(bundle: FindingBundle, ctx: DeriveContext): FindingOutcome {
  const f = bundle.finding.data;
  const q = ctx.policy.quorum.quorum[f.claimed_severity] ?? 2;
  return {
    id: f.id,
    state: bundle.withdrawal ? "withdrawn" : "in-review",
    verified_severity: null,
    claimed_severity: f.claimed_severity,
    review_round: 1,
    reviews: [],
    support: 0,
    refute: 0,
    duplicate: {},
    quorum_needed: q,
    badge_needed: ctx.policy.quorum.badge_required_at.includes(f.claimed_severity),
    badge_met: false,
    rescope_proposed: false,
    rule_version: ctx.policy.quorum.version,
    explanation: "placeholder",
  };
}

/** Status of a curated node / deliverable from its object-reviews (REQ-1108, §11.2). PLACEHOLDER BODY. */
export function deriveNodeStatus(node: RecordFile<CommonFrontMatter>, _reviews: RecordFile<ReviewFrontMatter>[], _ctx: DeriveContext): NodeStatus {
  return node.data.deprecated ? "deprecated" : "draft";
}

/** Derived graveyard entries (REQ-341, REQ-342) plus submitted GRV- files. PLACEHOLDER BODY. */
export function deriveGraveyard(repo: RepoContent, _outcomes: FindingOutcome[]): DerivedGraveyardEntry[] {
  return repo.graveyard.map((g) => ({
    id: g.data.id,
    kind: g.data.kind,
    subject: g.data.subject,
    reason_code: g.data.reason_code,
    derived: false,
    authors: g.data.authors,
    summary: g.data.summary,
    at: g.data.created,
  }));
}
