// Planner step (01 REQ-578, REQ-811; 03 §2.3 C). The planner sees only the reader's validated enums / IDs / line
// ranges and structured numbers from the Task API — never free text. Its reply must be a list of actions in a fixed
// schema; anything else is dropped here, and the policy executor checks every surviving action again.
import type { OrchestratorPolicy, SubPass } from "./policy.ts";
import type { ModelRequest } from "./providers.ts";
import { parseJsonObject, type Dropped, type ReaderItem } from "./reader.ts";
import type { QueueStats, TaskStat } from "./types.ts";

export const PROPOSALS = {
  "lease-steward": [],
  "intake-triage": ["duplicate-note", "lead-from-question", "finding-flag"],
  "queue-balance": ["priority-change"],
  "task-refiner": ["task-split", "task-merge", "task-rescope", "task-retire", "task-reopen"],
  "graph-gardener": ["concept-merge", "concept-split", "concept-link"],
  "health-reporter": [],
} as const satisfies Record<SubPass, readonly string[]>;
export type ProposalKind = (typeof PROPOSALS)[SubPass][number];
export const ALL_PROPOSALS: readonly string[] = Object.values(PROPOSALS).flat();

export type PlannedAction =
  | { type: "label"; sub_pass: SubPass; op: "add" | "remove"; object: string; label: string }
  | { type: "propose"; sub_pass: SubPass; proposal: ProposalKind; objects: string[]; evidence: { object: string; lines: [number, number] }[] }
  | { type: "reassign"; sub_pass: SubPass; lease: string };

/** Action types the spec forbids outright (01 §8.4 "Never", REQ-817). Named so the run report says why. */
const FORBIDDEN: Record<string, string> = {
  comment: "comment-forbidden", reply: "comment-forbidden", "discussion-comment": "comment-forbidden", review: "review-forbidden",
  approve: "review-forbidden", revoke: "revoke-forbidden", "end-lease": "revoke-forbidden", close: "structural-change-not-pr",
  merge: "merge-forbidden", "set-severity": "state-change-forbidden", "set-status": "state-change-forbidden",
  "set-verdict": "state-change-forbidden", "set-points": "state-change-forbidden", "edit-file": "structural-change-not-pr",
};

export interface PlannerInput {
  subPass: SubPass;
  items: (ReaderItem & { kind: string; labels: string[] })[];
  tasks?: TaskStat[];
  queue?: QueueStats;
  labelVocabulary: string[];
  remaining: { labels: number; prs: number };
}

export const PLANNER_SYSTEM = [
  "You are the planner step of a triage pipeline. Your input is structured data only: classifications, object IDs,",
  "line ranges and counters. Choose actions for the given sub_pass and answer ONLY with one JSON object:",
  '{"actions":[ ... ]} where each action is exactly one of:',
  '{"type":"label","op":"add"|"remove","object":"<object id>","label":"<label from label_vocabulary>"}',
  '{"type":"propose","proposal":"<one of allowed_proposals>","objects":["<object id>"],"evidence":[{"object":"<object id>","lines":[<start>,<end>]}]}',
  "Use only object IDs present in the input. Stay within the remaining counts. Prefer no action over a doubtful one.",
  "There is no action for comments, reviews, closing, merging, or changing status, severity, verdicts or points.",
].join("\n");

export function buildPlannerRequest(inp: PlannerInput, maxTokens: number): ModelRequest {
  const payload = {
    sub_pass: inp.subPass,
    allowed_proposals: PROPOSALS[inp.subPass],
    label_vocabulary: inp.labelVocabulary,
    remaining: inp.remaining,
    items: inp.items.map((i) => ({ id: i.id, kind: i.kind, labels: i.labels, category: i.category, area: i.area, flags: i.flags, related: i.related, lines: i.lines })),
    tasks: inp.tasks?.map((t) => ({ task: t.task, kind: t.kind, priority: t.priority, open_slots: t.open_slots, releases: t.releases })),
    queue: inp.queue,
  };
  return { system: PLANNER_SYSTEM, user: JSON.stringify(payload), maxTokens };
}

const ID_RE = /^[A-Z]{2,5}-\d{1,9}$|^[A-Z]{3}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LABEL_RE = /^[a-z]+:[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isId = (v: unknown): v is string => typeof v === "string" && v.length <= 80 && ID_RE.test(v);
const isInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);

/** Strict shape check of the planner reply. Returns typed actions; the executor decides what may run. */
export function validatePlannerOutput(text: string, subPass: SubPass, max = 100): { actions: PlannedAction[]; dropped: Dropped[] } {
  const dropped: Dropped[] = [];
  const obj = parseJsonObject(text);
  if (!obj || !Array.isArray(obj.actions)) return { actions: [], dropped: [{ stage: "planner", type: "response", reason: "not-schema-json" }] };
  const actions: PlannedAction[] = [];
  const keysOk = (r: Record<string, unknown>, allowed: string[]) => Object.keys(r).every((k) => allowed.includes(k));
  for (const raw of obj.actions) {
    if (actions.length + dropped.length >= max) { dropped.push({ stage: "planner", type: "action", reason: "too-many-actions" }); break; }
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) { dropped.push({ stage: "planner", type: "action", reason: "not-object" }); continue; }
    const r = raw as Record<string, unknown>;
    const type = typeof r.type === "string" && /^[a-z-]{1,30}$/.test(r.type) ? r.type : "invalid";
    const bad = (reason: string) => dropped.push({ stage: "planner", type, reason });
    if (FORBIDDEN[type]) { bad(FORBIDDEN[type]); continue; }
    if (type === "label") {
      if (!keysOk(r, ["type", "op", "object", "label"])) { bad("unknown-key"); continue; }
      if ((r.op !== "add" && r.op !== "remove") || !isId(r.object) || typeof r.label !== "string" || !LABEL_RE.test(r.label)) { bad("bad-shape"); continue; }
      actions.push({ type: "label", sub_pass: subPass, op: r.op, object: r.object, label: r.label });
    } else if (type === "propose") {
      if (!keysOk(r, ["type", "proposal", "objects", "evidence"])) { bad("unknown-key"); continue; }
      if (typeof r.proposal !== "string" || !ALL_PROPOSALS.includes(r.proposal)) { bad("unknown-proposal"); continue; }
      if (!Array.isArray(r.objects) || r.objects.length === 0 || r.objects.length > 10 || !r.objects.every(isId)) { bad("bad-objects"); continue; }
      const ev = r.evidence ?? [];
      if (!Array.isArray(ev) || ev.length > 10) { bad("bad-evidence"); continue; }
      const evidence: { object: string; lines: [number, number] }[] = [];
      let ok = true;
      for (const e of ev) {
        const x = e as Record<string, unknown>;
        if (typeof e !== "object" || e === null || !keysOk(x, ["object", "lines"]) || !isId(x.object) || !Array.isArray(x.lines) || x.lines.length !== 2 || !isInt(x.lines[0]) || !isInt(x.lines[1])) { ok = false; break; }
        evidence.push({ object: x.object, lines: [x.lines[0] as number, x.lines[1] as number] });
      }
      if (!ok) { bad("bad-evidence"); continue; }
      actions.push({ type: "propose", sub_pass: subPass, proposal: r.proposal as ProposalKind, objects: [...new Set(r.objects as string[])], evidence });
    } else {
      bad("action-not-allowed");
    }
  }
  return { actions, dropped };
}

/** Labels the planner may choose from: the policy allow-list plus `area-<slug>` for known areas. */
export function labelVocabulary(p: OrchestratorPolicy, areas: string[]): string[] {
  return [...p.labels.allowed.map((l) => p.labels.prefix + l), ...areas.map((a) => `${p.labels.prefix}${p.labels.area_prefix}${a}`)];
}
