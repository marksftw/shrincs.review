// Strict ID checks for everything that can reach the planner or the executor (REQ-578: the planner sees only
// enums, verified IDs and integers). IDs come from contributor-controlled places (front matter, branch names), so a
// value that is not exactly an ID of the expected type is dropped, never passed on.
import { isValidId, seqId } from "../../../checker/src/ids.ts";
import type { NodeType } from "../../../checker/src/model.ts";
import type { IntakeKind, PassInputs, TargetType } from "./types.ts";

const FND = seqId("FND");
const QST = seqId("QST");
const TASK = seqId("TASK");
const LSE = seqId("LSE");
const MAX_ID = 80;

export const isFindingId = (v: unknown): v is string => typeof v === "string" && v.length <= MAX_ID && FND.test(v);
export const isQuestionId = (v: unknown): v is string => typeof v === "string" && v.length <= MAX_ID && QST.test(v);
export const isTaskId = (v: unknown): v is string => typeof v === "string" && v.length <= MAX_ID && TASK.test(v);
export const isLeaseId = (v: unknown): v is string => typeof v === "string" && v.length <= MAX_ID && LSE.test(v);
export const isNodeId = (v: unknown, type?: NodeType): v is string => typeof v === "string" && v.length <= MAX_ID && isValidId(v, type);
export const isPosInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v > 0;
export const isNonNegInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const isCount = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v) && v >= 0;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KIND = /^[a-z]+(?:-[a-z]+)*$/;
const LABEL = /^[a-z]+:[a-z0-9]+(?:-[a-z0-9]+)*$/;
const INTAKE_ID: Record<IntakeKind, (v: unknown) => boolean> = { finding: isFindingId, question: isQuestionId, "prior-work": (v) => isFindingId(v) || isQuestionId(v) };
const TARGETS: TargetType[] = ["issue", "pr", "discussion"];

/**
 * Drop every input record whose IDs or integers are not strictly well-formed. Returns the clean inputs and the
 * number of records dropped per kind (reported as `input:bad-id`).
 */
export function sanitizeInputs(inp: PassInputs): { inputs: PassInputs; dropped: string[] } {
  const dropped: string[] = [];
  const keep = <T>(kind: string, xs: T[], ok: (x: T) => boolean): T[] => xs.filter((x) => (ok(x) ? true : (dropped.push(kind), false)));
  const inputs: PassInputs = {
    intake: keep("intake", inp.intake, (i) => (INTAKE_ID[i.kind]?.(i.object_id) ?? false) && TARGETS.includes(i.target?.type) && isPosInt(i.target?.number) && Array.isArray(i.labels))
      .map((i) => ({ ...i, labels: i.labels.filter((l) => typeof l === "string" && LABEL.test(l)) })),
    graph: keep("graph", inp.graph, (g) => isNodeId(g.object_id) && isNonNegInt(g.inbound_links) && isNonNegInt(g.outbound_links)),
    leases: keep("lease", inp.leases, (l) => isLeaseId(l.id) && isTaskId(l.task) && isNonNegInt(l.slot) && ["expired", "released", "active", "revoked"].includes(l.state) && typeof l.reassigned === "boolean"
      && (l.release_reason === null || (typeof l.release_reason === "string" && KIND.test(l.release_reason)))),
    tasks: keep("task", inp.tasks, (t) => isTaskId(t.task) && typeof t.kind === "string" && KIND.test(t.kind) && Number.isFinite(t.priority) && isNonNegInt(t.open_slots)
      && Object.entries(t.releases ?? {}).every(([k, v]) => KIND.test(k) && isNonNegInt(v))),
    queue: Object.fromEntries(Object.entries(inp.queue).map(([k, v]) => [k, isCount(v) ? v : 0])) as unknown as PassInputs["queue"],
    prs: { open: isNonNegInt(inp.prs.open) ? inp.prs.open : Number.MAX_SAFE_INTEGER, approved: isNonNegInt(inp.prs.approved) ? inp.prs.approved : 0, rejected_as_malfunction: isNonNegInt(inp.prs.rejected_as_malfunction) ? inp.prs.rejected_as_malfunction : 0 },
    areas: keep("area", inp.areas, (a) => typeof a === "string" && a.length <= 60 && SLUG.test(a)),
  };
  return { inputs, dropped };
}
