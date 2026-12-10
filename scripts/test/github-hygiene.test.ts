// .github hygiene files (01 REQ-701, REQ-721, §7.3, §7.4).
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const ROOT = resolve(import.meta.dirname, "..", "..");
const GH = join(ROOT, ".github");

const REQ_701 = [
  "/*", "/.github/**", "/infra/**", "/api/**", "/site/**", "/orchestrator/**", "/checker/**", "/crosstest/harness/**",
  "/proofs/**/lakefile*", "/proofs/**/lean-toolchain", "/proofs/**/flake.*", "/protocol/**", "/policy/**", "/governance/**", "/baseline/**",
];

function codeowners(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const line of readFileSync(join(GH, "CODEOWNERS"), "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const [pattern, ...owners] = t.split(/\s+/);
    out.set(pattern as string, owners);
  }
  return out;
}

describe("CODEOWNERS (REQ-701)", () => {
  const co = codeowners();
  it("assigns every platform path, root files and baseline/ to maintainers", () => {
    for (const p of REQ_701) {
      expect(co.get(p), p).toBeDefined();
      expect(co.get(p)!.length, p).toBeGreaterThan(0);
      // ADR 0010: the sole maintainer by name until the shrincsnet maintainers team exists.
      for (const o of co.get(p)!) expect(["@Rob1Ham", "@shrincsnet/maintainers"], p).toContain(o);
    }
  });
  it("leaves tasks/, leads/ and content paths to shrincs-gate and the merge queue", () => {
    for (const p of co.keys()) expect(REQ_701, `unexpected CODEOWNERS rule ${p}`).toContain(p);
  });
});

describe("issue and discussion forms (REQ-721, §7.3)", () => {
  const labels = parse(readFileSync(join(ROOT, "policy", "labels.yaml"), "utf8")) as { namespaces: Record<string, { labels: string[] }> };
  const known = new Set(Object.entries(labels.namespaces).flatMap(([ns, v]) => v.labels.map((l) => `${ns}:${l}`)));
  it("disables blank issues", () => {
    expect(parse(readFileSync(join(GH, "ISSUE_TEMPLATE", "config.yml"), "utf8")).blank_issues_enabled).toBe(false);
  });
  it("has the appeal, conflict and platform-bug forms with their §7.3 fields, using only manifest labels", () => {
    const want: Record<string, string[]> = { "appeal.yml": ["decision", "grounds", "evidence"], "conflict.yml": ["person", "relationship", "source"], "bug.yml": ["component", "steps", "expected", "actual"] };
    for (const [file, ids] of Object.entries(want)) {
      const form = parse(readFileSync(join(GH, "ISSUE_TEMPLATE", file), "utf8")) as { labels?: string[]; body: { id?: string }[] };
      const got = form.body.map((b) => b.id).filter(Boolean);
      for (const id of ids) expect(got, `${file}:${id}`).toContain(id);
      for (const l of form.labels ?? []) expect(known.has(l), `${file} label ${l}`).toBe(true);
    }
    expect(readdirSync(join(GH, "ISSUE_TEMPLATE")).sort()).toEqual(["appeal.yml", "bug.yml", "config.yml", "conflict.yml"]);
  });
  it("has the questions discussion form", () => {
    const form = parse(readFileSync(join(GH, "DISCUSSION_TEMPLATE", "questions.yml"), "utf8")) as { body: { id?: string }[] };
    expect(form.body.map((b) => b.id)).toEqual(["question", "context", "related", "expertise", "agent"]);
  });
});
