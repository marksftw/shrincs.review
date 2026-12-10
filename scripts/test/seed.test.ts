import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadRepo } from "../../checker/src/loader.ts";
import { TASK_KINDS } from "../../checker/src/model.ts";
import { pinFile } from "../seed/generate-baseline.ts";
import { allNodes } from "../seed/generate-graph.ts";
import { taskFiles } from "../seed/generate-tasks.ts";
import { PINS } from "../seed/pins.ts";
import { record } from "../seed/yaml.ts";

const root = resolve(import.meta.dirname, "../..");
const repo = loadRepo(root);
const nodeIds = new Set([...repo.nodes.map((n) => n.data.id), ...repo.pins.map((p) => p.data.id)]);
const pinById = new Map(repo.pins.map((p) => [p.data.id, p.data]));

describe("baseline R0", () => {
  it("has one pin per docs/02 key with full hex commits", () => {
    expect(repo.baselineCurrent).toBe("R0");
    expect(repo.pins).toHaveLength(29);
    for (const p of repo.pins) {
      expect(p.path).toBe(`baseline/R0/${p.data.id}.md`);
      expect(p.data.commit).toMatch(p.data.object_format === "sha256" ? /^[0-9a-f]{64}$/ : /^[0-9a-f]{40}$/);
      for (const v of Object.values(p.data.paths)) expect(v).toMatch(/^([0-9a-f]{40}|[0-9a-f]{64}|unverified)$/);
    }
    expect(pinById.get("PIN-R0-bip-impl")?.constant_time_claim).toBe(false);
    expect(pinById.get("PIN-R0-csm")?.object_format).toBe("sha256");
  });
  it("committed pin files match the generator", () => {
    for (const p of PINS) expect(readFileSync(join(root, "baseline/R0", `PIN-R0-${p.key}.md`), "utf8")).toBe(pinFile(p));
  });
});

describe("graph seed", () => {
  it("committed nodes match the generator, links resolve, summaries short", () => {
    for (const n of allNodes()) {
      expect(readFileSync(join(root, n.dir, `${n.id}.md`), "utf8")).toBe(record(n.front, n.body));
    }
    for (const n of repo.nodes) {
      expect(n.path.endsWith(`/${n.data.id}.md`)).toBe(true);
      expect(n.data.summary.length).toBeLessThanOrEqual(300);
      for (const l of n.data.links ?? []) expect(nodeIds.has(l.target), `${n.data.id} -> ${l.target}`).toBe(true);
      for (const ref of n.data.pins ?? []) {
        const pin = pinById.get(ref.pin);
        expect(pin, ref.pin).toBeDefined();
        if (ref.blob) expect(pin?.paths[ref.path]).toBe(ref.blob);
        expect(ref.permalink).toContain(`/${pin?.commit}/`);
      }
    }
  });
  it("has no clickable upstream issue or PR links (REQ-1218)", () => {
    for (const n of repo.nodes) expect(n.body + JSON.stringify(n.data)).not.toMatch(/github\.com\/[^/\s]+\/[^/\s]+\/(issues|pull)\//);
  });
});

describe("Day-1 seed task pack", () => {
  const tasks = repo.tasks.filter((t) => t.data.source === "seed-pack");
  it("has at least 200 slots", () => {
    expect(tasks.reduce((a, t) => a + t.data.slots, 0)).toBeGreaterThanOrEqual(200);
  });
  it("IDs are sequential and file names equal IDs", () => {
    const ids = tasks.map((t) => t.data.id).sort();
    ids.forEach((id, i) => expect(id).toBe(`TASK-${String(i + 1).padStart(6, "0")}`));
    for (const t of tasks) expect(t.path).toBe(`tasks/${t.data.id}.md`);
  });
  it("targets exist, pins exist in baseline/R0, links are about the targets", () => {
    for (const t of tasks) {
      expect(t.data.targets.length).toBeGreaterThan(0);
      for (const target of t.data.targets) expect(nodeIds.has(target), `${t.data.id} target ${target}`).toBe(true);
      expect(t.data.baseline).toBe("R0");
      expect((t.data.pins ?? []).length).toBeGreaterThan(0);
      for (const ref of t.data.pins ?? []) expect(pinById.has(ref.pin), ref.pin).toBe(true);
      expect((t.data.links ?? []).map((l) => l.target).sort()).toEqual([...t.data.targets].sort());
      expect(TASK_KINDS).toContain(t.data.kind);
    }
  });
  it("covers the launch-scope areas and newcomer curation", () => {
    const all = tasks.flatMap((t) => t.data.targets);
    for (const id of ["SPC-checksigmux-0xc2", "SPC-docs-state-md", "CON-qrom", "CON-buff-security", "IMP-bip-impl", "IMP-impl-appliedpqc", "IMP-impl-yuvadm", "IMP-libshrincs", "PIN-R0-sa-lean-1", "PIN-R0-sa-lean-2"]) expect(all).toContain(id);
    expect(tasks.filter((t) => t.data.skill_track === "general" && t.data.kind === "graph-curation").length).toBeGreaterThanOrEqual(30);
  });
  it("committed files match the generator", () => {
    for (const f of taskFiles()) expect(readFileSync(join(root, "tasks", `${f.id}.md`), "utf8")).toBe(f.text);
  });
});

describe("protocol", () => {
  it("SHA256SUMS matches and the versioned copy is identical", () => {
    const text = readFileSync(join(root, "protocol/protocol.txt"));
    const sum = createHash("sha256").update(text).digest("hex");
    expect(readFileSync(join(root, "protocol/SHA256SUMS"), "utf8")).toContain(`${sum}  protocol.txt`);
    expect(readFileSync(join(root, "protocol/versions/protocol-v0.2.0.txt")).equals(text)).toBe(true);
    // Older versions stay byte-identical and listed (REQ-504).
    const v1 = readFileSync(join(root, "protocol/versions/protocol-v0.1.0.txt"));
    expect(readFileSync(join(root, "protocol/SHA256SUMS"), "utf8")).toContain(`${createHash("sha256").update(v1).digest("hex")}  versions/protocol-v0.1.0.txt`);
    expect(readFileSync(join(root, "README.md"), "utf8")).toContain(sum);
    expect(text.toString("utf8").split("\n").slice(0, 3).join("\n")).toMatch(/Version: 0\.2\.0\nDate: 2026-12-10/);
  });
  it("has one template per task kind", () => {
    const files = readdirSync(join(root, "protocol/templates")).sort();
    expect(files).toEqual([...TASK_KINDS].map((k) => `${k}.md`).sort());
  });
});
