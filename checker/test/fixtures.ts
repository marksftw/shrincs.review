// Test fixtures: in-memory records and repos built from the real policy files.
import { fileURLToPath } from "node:url";
import type { DeriveContext, ReviewerInfo } from "../src/derive.ts";
import type {
  CommonFrontMatter, DecisionFrontMatter, FindingBundle, FindingFrontMatter, PinFrontMatter, RecordFile, RepoContent,
  ReviewFrontMatter, Severity, VerdictKind,
} from "../src/model.ts";
import { loadPolicy } from "../src/policy.ts";

export const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const policy = loadPolicy(ROOT);

export const COMMIT = "5a6878a03bb9e7be713b310f3d7ca31d8a05ec14";
export const BLOB = "0aa1d997043ebfba4ab4db665eab65dbdb66bee3";
export const SHA = "a".repeat(40);

export const agent = (autonomy: "autopilot" | "supervised" | "manual" = "supervised") => ({
  tool: "test-tool",
  model: "test/model",
  autonomy,
  operator_reviewed: true,
  protocol_version: "0.1.0",
});

export function rec<F>(path: string, data: F, body = ""): RecordFile<F> {
  return { path, data, body };
}

export function common(id: string, type: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id,
    type,
    title: `Title of ${id}`,
    summary: "A short summary.",
    authors: [1],
    agent: agent(),
    created: "2026-12-01",
    updated: "2026-12-01",
    license: "MIT",
    ...extra,
  };
}

export function pinRec(key = "bip", extra: Partial<PinFrontMatter> = {}): RecordFile<PinFrontMatter> {
  return rec(`baseline/R0/PIN-R0-${key}.md`, {
    id: `PIN-R0-${key}`,
    type: "baseline-pin",
    title: `Pin ${key}`,
    summary: "Pinned artifact.",
    key,
    baseline: "R0",
    role: "spec",
    repo: "SHRINCS/shrincs-bip",
    commit: COMMIT,
    object_format: "sha1",
    paths: { "SHRINCS.md": BLOB },
    license: "CC0-1.0 OR MIT",
    family: "A",
    bip_window: COMMIT,
    constant_time_claim: false,
    date_pinned: "2026-12-10",
    ...extra,
  } as PinFrontMatter);
}

export function spcRec(slug: string, extra: Record<string, unknown> = {}): RecordFile<CommonFrontMatter> {
  return rec(
    `graph/spec/SPC-${slug}.md`,
    common(`SPC-${slug}`, "spec-section", {
      baseline: "R0",
      pins: [{ pin: "PIN-R0-bip", path: "SHRINCS.md", blob: BLOB, lines: "1-10" }],
      links: [{ type: "part-of", target: "PIN-R0-bip" }],
      ...extra,
    }) as unknown as CommonFrontMatter,
  );
}

export function conRec(slug: string, extra: Record<string, unknown> = {}): RecordFile<CommonFrontMatter> {
  return rec(`graph/concepts/CON-${slug}.md`, common(`CON-${slug}`, "concept", extra) as unknown as CommonFrontMatter);
}

export function findingData(id: string, extra: Partial<FindingFrontMatter> = {}): FindingFrontMatter {
  return {
    ...(common(id, "finding") as unknown as CommonFrontMatter),
    type: "finding",
    baseline: "R0",
    finding_type: "sec",
    claim: "Under X, Y happens, contrary to Z.",
    targets: ["SPC-root"],
    claimed_severity: "medium",
    severity_argument: "Measurable margin loss.",
    assumptions: ["none"],
    evidence: "steps",
    finder_confidence: 0.6,
    prior_art: "searched",
    task: "TASK-000001",
    lease: "LSE-000001",
    links: [{ type: "about", target: "SPC-root" }],
    ...extra,
  } as FindingFrontMatter;
}

let revSeq = 100;
export function reviewRec(
  fnd: string,
  reviewer: number,
  verdict: VerdictKind,
  level: Severity = "medium",
  extra: Partial<ReviewFrontMatter> = {},
): RecordFile<ReviewFrontMatter> {
  const id = `REV-${String(++revSeq).padStart(6, "0")}`;
  return rec(`findings/${fnd}/reviews/${id}.md`, {
    ...(common(id, "review", { authors: [reviewer] }) as unknown as CommonFrontMatter),
    type: "review",
    subject: fnd,
    subject_blob_sha: SHA,
    review_round: 1,
    lease: "LSE-000002",
    verdict,
    severity_assessment: { level, definition: level },
    reproduction: "not-applicable",
    reviewer_confidence: 0.8,
    links: [{ type: "reviews", target: fnd }],
    ...(verdict === "duplicate-of" ? { duplicate_of: "FND-000009" } : {}),
    ...(verdict === "valid-narrower" ? { narrower_claim: "narrower" } : {}),
    ...extra,
  } as ReviewFrontMatter);
}

let decSeq = 0;
export function decisionRec(fnd: string, extra: Partial<DecisionFrontMatter>): RecordFile<DecisionFrontMatter> {
  const id = `DEC-${String(++decSeq).padStart(6, "0")}`;
  return rec(`findings/${fnd}/decisions/${id}.md`, {
    id,
    subject: fnd,
    kind: "contested-adjudication",
    outcome: "accepted",
    reason: "because",
    authors: [99],
    created: "2026-12-05",
    ...extra,
  } as DecisionFrontMatter);
}

export function bundle(f: FindingFrontMatter, reviews: RecordFile<ReviewFrontMatter>[] = [], decisions: RecordFile<DecisionFrontMatter>[] = []): FindingBundle {
  return { dir: `findings/${f.id}`, finding: rec(`findings/${f.id}/finding.md`, f), reviews, decisions, evidence: [] };
}

export function emptyRepo(extra: Partial<RepoContent> = {}): RepoContent {
  return {
    root: "/nonexistent",
    baselineCurrent: "R0",
    pins: [],
    tasks: [],
    findings: [],
    reviews: [],
    decisions: [],
    leads: [],
    graveyard: [],
    nodes: [],
    coverage: [],
    people: [],
    governance: { maintainers: [], badges: [], tier_overrides: [], conflicts: [] },
    ...extra,
  };
}

export function ctx(people: Record<number, Partial<ReviewerInfo>> = {}, extra: Partial<DeriveContext> = {}): DeriveContext {
  return {
    policy,
    now: new Date("2026-12-10T00:00:00Z"),
    people: (id) => ({ tier: "T2", badge: false, ...people[id] }),
    ...extra,
  };
}
