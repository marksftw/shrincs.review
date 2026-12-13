// Content-addressed data export (REQ-1303, 03 §2.3 A): dist/data/content/<sha256>.json + dist/data/content-manifest.json.
import {
  activity, findings, graveyard, nodeIndex, outcomes, policy, protocol, repo, sha256, snapshotTime, tasks, allPeopleIds, personInfo,
} from "./data.ts";

export interface ExportFile {
  name: string;
  description: string;
  sha256: string;
  path: string;
  bytes: number;
  records: number;
  body: string;
}

function file(name: string, description: string, data: unknown[]): ExportFile {
  const body = `${JSON.stringify({ name, generated_from_snapshot: snapshotTime, records: data }, null, 1)}\n`;
  const h = sha256(body);
  return { name, description, sha256: h, path: `/data/content/${h}.json`, bytes: Buffer.byteLength(body), records: data.length, body };
}

const strip = <T extends { body?: string }>(x: T) => x;

export const exportFiles: ExportFile[] = [
  file("findings", "Every finding record with its reviews, decisions, withdrawal and evidence list, plus the derived outcome.",
    repo.findings.map((b) => ({ finding: strip(b.finding), reviews: b.reviews, decisions: b.decisions, withdrawal: b.withdrawal ?? null, evidence: b.evidence, outcome: outcomes.get(b.finding.data.id) ?? null }))),
  file("findings-index", "Index rows shown on /findings, including intake items from open pull requests.",
    findings.map((f) => ({ id: f.id, title: f.title, finding_type: f.finding_type, state: f.state, claimed: f.claimed, verified: f.verified, targets: f.targets, authors: f.authors, source: f.source }))),
  file("nodes", "Every graph node, task, pin, review, decision, lead and graveyard file (front matter and body).", [...nodeIndex.values()].map((n) => ({ id: n.id, type: n.type, path: n.path, data: n.data, body: n.body }))),
  file("tasks", "Task board rows: definitions joined with live slot state.", tasks.map(({ data: _d, ...t }) => t)),
  file("pins", "Baseline pin files.", repo.pins),
  file("graveyard", "Derived and submitted graveyard entries.", graveyard),
  file("people", "People with their public facts.", allPeopleIds().map((id) => personInfo(id))),
  file("governance", "Maintainer roster, badges, tier overrides and conflicts register.", [repo.governance]),
  file("activity", "Activity feed items.", activity),
  file("policy-versions", "Versions of every policy file used for this build.", Object.entries(policy).map(([k, v]) => ({ policy: k, version: (v as { version?: string }).version ?? null }))),
  file("protocol", "Protocol versions mirrored on this site.", protocol.versions.map((v) => ({ version: v.version, sha256: v.sha256 }))),
];

export const manifestBody = `${JSON.stringify({
  schema: "shrincs-content-manifest/1",
  generated_from_snapshot: snapshotTime,
  baseline: repo.baselineCurrent,
  files: exportFiles.map(({ body: _b, ...f }) => f),
}, null, 1)}\n`;
