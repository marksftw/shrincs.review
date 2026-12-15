// Inputs the orchestrator gathers (01 §8.2). Every piece of user-written text arrives as a REQ-572 envelope and is
// read only by the reader step (REQ-578). Everything else here is structured: IDs, enums and numbers.
import type { Envelope } from "../../../checker/src/envelope.ts";

export type IntakeKind = "finding" | "question" | "prior-work";
export type TargetType = "issue" | "pr" | "discussion";

export interface IntakeItem {
  /** Verified object ID from the Task API / repo, e.g. FND-000123, QST-000004. */
  object_id: string;
  kind: IntakeKind;
  /** Where `triage:` labels go. Comes from the Task API, never from model output. */
  target: { type: TargetType; number: number };
  labels: string[];
  text: Envelope;
}

export interface GraphNodeInput {
  /** SPC-, CON-, IMP-, ... node ID from the repo. */
  object_id: string;
  inbound_links: number;
  outbound_links: number;
  text: Envelope;
}

export interface ReassignableLease {
  id: string;
  task: string;
  slot: number;
  state: "expired" | "released" | "active" | "revoked";
  reassigned: boolean;
  release_reason: string | null;
}

export interface TaskStat {
  task: string;
  kind: string;
  priority: number;
  open_slots: number;
  /** Count of releases per release reason (policy/leases.yaml `release_reasons`). */
  releases: Record<string, number>;
}

export interface QueueStats {
  review_backlog: number;
  oldest_review_age_hours: number;
  intake_last_24h: number;
  open_findings: number;
}

export interface OrchestratorPrStats {
  /** Orchestrator PRs currently open and unapproved. */
  open: number;
  /** Decided in the REQ-816 window (bait-closed PRs excluded by the port). */
  approved: number;
  rejected_as_malfunction: number;
}

export interface PassInputs {
  intake: IntakeItem[];
  graph: GraphNodeInput[];
  leases: ReassignableLease[];
  tasks: TaskStat[];
  queue: QueueStats;
  prs: OrchestratorPrStats;
  /** Known spec-area slugs: `SPC-<slug>` nodes. `triage:area-<slug>` is allowed only for these. */
  areas: string[];
}
