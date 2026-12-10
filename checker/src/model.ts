// Domain model for shrincs.review records (01 §3, §11.2). Field names follow the spec (snake_case).
// This file is the shared contract between checker, site and api. Change it deliberately.

export const SEVERITIES = ["informational", "low", "medium", "high", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const FINDING_TYPES = ["sec", "math", "ambiguity", "discrepancy", "impl-bug", "vector-gap", "docs"] as const;
export type FindingType = (typeof FINDING_TYPES)[number];

export const TASK_KINDS = [
  "area-review", "finding-review", "object-review", "reproduce", "refute-attempt", "crosstest-vectors",
  "crosstest-adapter", "model-section", "proof-recheck", "proof-new", "statement-check", "lead-research",
  "explainer-module", "graph-curation", "triage", "baseline-update", "unsolicited-finding",
] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export const SKILL_TRACKS = ["general", "engineering", "cryptography", "formal-methods", "writing"] as const;
export type SkillTrack = (typeof SKILL_TRACKS)[number];

export const TIERS = ["T0", "T1", "T2", "T3"] as const;
export type Tier = (typeof TIERS)[number];

export const AUTONOMY = ["autopilot", "supervised", "manual"] as const;
export type Autonomy = (typeof AUTONOMY)[number];

export const VERDICTS = ["valid", "valid-narrower", "invalid", "not-reproducible", "out-of-scope", "duplicate-of"] as const;
export type VerdictKind = (typeof VERDICTS)[number];

export const REPRODUCTION = ["reproduced", "not-reproduced", "not-attempted", "not-applicable"] as const;

export const FINDING_STATES = [
  "intake", "intake-rejected", "in-review", "contested", "escalated-review", "maintainer-decision",
  "accepted", "refuted", "duplicate", "withdrawn", "reopened", "rescoped", "redacted",
] as const;
export type FindingState = (typeof FINDING_STATES)[number];

export const TASK_STATES = ["proposed", "open", "full", "awaiting-outcome", "done", "stale-baseline", "paused", "retired"] as const;
export type TaskState = (typeof TASK_STATES)[number];

export const NODE_STATUS = ["draft", "accepted", "rejected", "deprecated"] as const;
export type NodeStatus = (typeof NODE_STATUS)[number];

export const GRAVEYARD_KINDS = ["refuted-finding", "abandoned-approach", "null-result", "failed-refutation", "withdrawn"] as const;
export type GraveyardKind = (typeof GRAVEYARD_KINDS)[number];

export const GRAVEYARD_REASONS = [
  "wrong-assumption", "outside-model", "not-reproducible", "arithmetic-error", "misread-spec", "already-known",
  "blocked-tool", "blocked-knowledge", "time-exhausted", "claim-survived", "other",
] as const;
export type GraveyardReason = (typeof GRAVEYARD_REASONS)[number];

/** Node types of the knowledge graph (01 §11.4) and their ID prefixes. */
export const NODE_TYPES = {
  concept: "CON-",
  "spec-section": "SPC-",
  "code-location": "COD-",
  implementation: "IMP-",
  finding: "FND-",
  review: "REV-",
  proof: "PRF-",
  "test-vector-set": "TVS-",
  adapter: "ADP-",
  task: "TASK-",
  decision: "DEC-",
  question: "QST-",
  lead: "LEAD-",
  graveyard: "GRV-",
  explainer: "EXP-",
  "baseline-pin": "PIN-",
  coverage: "COV-",
} as const;
export type NodeType = keyof typeof NODE_TYPES;

/** Agent declaration (01 §3.3). */
export interface AgentDeclaration {
  tool: string;
  model: string;
  autonomy: Autonomy;
  operator_reviewed: boolean;
  protocol_version: string;
}

export interface Link {
  type: string;
  target: string;
  note?: string;
}

export interface PinRef {
  pin: string;
  path: string;
  blob?: string;
  lines?: string;
  symbol?: string;
  permalink?: string;
}

export interface Source {
  url: string;
  accessed: string;
}

/** Common front matter (01 §11.2). `status` is never typed by hand (REQ-311). */
export interface CommonFrontMatter {
  id: string;
  type: NodeType;
  title: string;
  summary: string;
  authors: number[];
  agent: AgentDeclaration;
  created: string;
  updated: string;
  baseline?: string;
  pins?: PinRef[];
  links?: Link[];
  sources?: Source[];
  license: "MIT";
  deprecated?: boolean;
}

/** A parsed Markdown record: front matter + body + where it lives. */
export interface RecordFile<F = Record<string, unknown>> {
  path: string; // repo-relative
  data: F;
  body: string;
}

export interface FindingFrontMatter extends CommonFrontMatter {
  type: "finding";
  finding_type: FindingType;
  claim: string;
  targets: string[];
  claimed_severity: Severity;
  severity_argument?: string;
  assumptions: string[];
  evidence: string;
  finder_confidence: number;
  prior_art: string;
  task: string; // TASK-id or "unsolicited-finding"
  lease: string; // LSE-id
  co_finder_shares?: Record<string, number>;
  upstream_status?: string;
  author_response?: string;
  /** Input fact, not a status: 2 after the finder's single pre-quorum amendment (REQ-412, ADR-1002). Default 1. */
  review_round?: number;
}

export interface ReviewFrontMatter extends CommonFrontMatter {
  type: "review";
  subject: string;
  subject_blob_sha: string;
  review_round: number;
  lease: string;
  verdict: VerdictKind;
  duplicate_of?: string; // FND-id when verdict is duplicate-of
  narrower_claim?: string;
  severity_assessment?: { level: Severity; definition: Severity };
  reproduction: (typeof REPRODUCTION)[number];
  reproduction_logs?: string[];
  reviewer_confidence: number;
  human_confirmed?: boolean; // browser confirmation, REQ-512 (mirrored from API)
}

export interface DecisionFrontMatter extends CommonFrontMatter {
  type: "decision";
  subject: string;
  kind: "veto" | "reopen" | "appeal" | "contested-adjudication" | "redaction" | "credit";
  outcome: string; // accepted | refuted | duplicate | reopened | redacted | upheld | rejected | ...
  review_round_new?: number;
  reason: string;
  dual_role_disclosure?: string;
  verified_severity?: Severity;
  /** Canonical earlier finding when `outcome` is `duplicate` (ADR-1002). */
  duplicate_of?: string;
}

export interface WithdrawalFrontMatter {
  id: string; // FND-id
  reason_code: string;
  authors: number[];
  created: string;
}

export interface TaskFrontMatter extends CommonFrontMatter {
  type: "task";
  kind: TaskKind;
  scope: string;
  targets: string[];
  skill_track: SkillTrack;
  min_tier: Tier;
  tools_needed?: string[];
  slots: number;
  priority: number;
  points_basis: number | "by-outcome";
  deliverable: string;
  parent?: string;
  children?: string[];
  source: "maintainer" | "orchestrator" | "lead-promotion" | "baseline-change" | "seed-pack";
  created_by_pr: string;
  coverage_target?: number;
  paused?: boolean;
  retired?: boolean;
  scope_author_maintainer?: boolean;
}

export interface LeadFrontMatter extends CommonFrontMatter {
  type: "lead";
  hypothesis: string;
  source_questions: string[];
  targets: string[];
  suggested_kind: TaskKind;
  proposed_by: string;
  asker_credit: number[];
  state: "proposed" | "open" | "investigating" | "produced-findings" | "null-result" | "dropped";
  resulting_tasks?: string[];
  resulting_findings?: string[];
}

export interface GraveyardFrontMatter extends CommonFrontMatter {
  type: "graveyard";
  kind: GraveyardKind;
  subject: string;
  reason_code: GraveyardReason;
  what_was_tried: string;
  where_it_broke: string;
  reusable_parts?: string;
  lease?: string;
}

export interface PinFrontMatter {
  id: string; // PIN-R0-<key>
  type: "baseline-pin";
  title: string;
  summary: string;
  key: string;
  baseline: string;
  role: string;
  repo: string; // owner/name
  commit: string; // 40 or 64 hex
  object_format: "sha1" | "sha256";
  paths: Record<string, string>; // path -> blob or sha256
  license: string; // upstream license as stated
  family: "A" | "B" | "C" | "-";
  tier?: string;
  bip_window: string;
  adapter?: string | null;
  constant_time_claim: boolean;
  date_pinned: string;
  changed_since_previous?: string;
  citation?: Record<string, string>;
  unverified?: string[];
}

export interface QuestionFrontMatter extends CommonFrontMatter {
  type: "question";
  discussion_url: string;
  asker: number;
  answerer?: number;
  agent_written?: boolean;
  answer_state: "unanswered" | "answered" | "captured-in-graph";
  triage_state?: string;
}

export interface PersonFile {
  id: string; // u<id>
  login: string;
  bio?: string;
  employers: string[];
  funders: string[];
  shrincs_author_ties?: string;
}

export interface GovernanceRoster {
  maintainers: { id: number; login: string; since: string; reason: string; granted_by: string; unverified?: boolean }[];
  badges: { id: number; login: string; path: 1 | 2 | 3 | 4; reason: string; granted_by: string; date: string; revoked?: string; unverified?: boolean }[];
  tier_overrides: { id: number; login: string; tier: Tier; reason: string; by: string; date: string }[];
  conflicts: { id?: number; login?: string; name?: string; relationship: string; source: string; date: string }[];
}

/** Everything loaded from a checkout of the repo. */
export interface RepoContent {
  root: string;
  baselineCurrent: string;
  pins: RecordFile<PinFrontMatter>[];
  tasks: RecordFile<TaskFrontMatter>[];
  findings: FindingBundle[];
  reviews: RecordFile<ReviewFrontMatter>[]; // non-finding reviews (reviews/)
  decisions: RecordFile<DecisionFrontMatter>[]; // non-finding decisions (decisions/)
  leads: RecordFile<LeadFrontMatter>[];
  graveyard: RecordFile<GraveyardFrontMatter>[];
  nodes: RecordFile<CommonFrontMatter>[]; // graph/** curated nodes (CON/SPC/COD/IMP/QST) + explainer + proofs + vectors
  coverage: RecordFile<Record<string, unknown>>[];
  people: RecordFile<PersonFile>[];
  governance: GovernanceRoster;
}

export interface FindingBundle {
  dir: string;
  finding: RecordFile<FindingFrontMatter>;
  reviews: RecordFile<ReviewFrontMatter>[];
  decisions: RecordFile<DecisionFrontMatter>[];
  withdrawal?: RecordFile<WithdrawalFrontMatter>;
  evidence: string[]; // repo-relative paths
}
