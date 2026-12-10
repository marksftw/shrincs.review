import { createHash, createPublicKey, verify } from "node:crypto";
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
// ADR 0014: the generators are bootstrap tools. Their output is compared with the frozen digests of the R0 seed
// (scripts/seed/SEED-R0.sha256), not with the live files, which graph-curation, triage and baseline-update PRs edit.
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const SEED = new Map(readFileSync(join(root, "scripts/seed/SEED-R0.sha256"), "utf8").trim().split("\n").map((l) => [l.slice(66), l.slice(0, 64)] as const));
const seedMatches = (path: string, text: string) => expect(sha(text), `${path}: generator output differs from the frozen R0 seed`).toBe(SEED.get(path));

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
  it("the generator still produces the frozen R0 seed pins", () => {
    for (const p of PINS) seedMatches(`baseline/R0/PIN-R0-${p.key}.md`, pinFile(p));
  });
});

describe("graph seed", () => {
  it("the generator still produces the frozen R0 seed nodes", () => {
    const nodes = allNodes();
    for (const n of nodes) seedMatches(`${n.dir}/${n.id}.md`, record(n.front, n.body));
    expect([...SEED.keys()].filter((k) => k.startsWith("graph/")).length).toBe(nodes.length);
  });
  it("live nodes (seed or curated) have their file names, links resolve, summaries short", () => {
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
  it("the generator still produces the frozen R0 seed tasks", () => {
    for (const f of taskFiles()) seedMatches(`tasks/${f.id}.md`, f.text);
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
  it("the committed minisign signature verifies against protocol-v0.2.0 with the committed key", () => {
    // minisign format: key = "Ed" + keyid(8, LE) + ed25519 pk(32); sig = alg(2) + keyid(8) + sig(64).
    // "Ed" signs the file bytes; "ED" signs BLAKE2b-512 of them. The global signature covers sig || trusted comment.
    const pubLine = readFileSync(join(root, "protocol/shrincs-protocol.pub"), "utf8").trim().split("\n")[1]!;
    const pub = Buffer.from(pubLine, "base64");
    expect(pub.length).toBe(42);
    expect(pub.subarray(0, 2).toString("latin1")).toBe("Ed");
    const keyId = Buffer.from(pub.subarray(2, 10)).reverse().toString("hex").toUpperCase();
    expect(keyId).toBe("C1DA24EE77117EA2");
    const key = createPublicKey({ key: { kty: "OKP", crv: "Ed25519", x: pub.subarray(10).toString("base64url") }, format: "jwk" });
    const msg = readFileSync(join(root, "protocol/versions/protocol-v0.2.0.txt"));
    const sigFile = readFileSync(join(root, "protocol/protocol.txt.minisig"));
    expect(readFileSync(join(root, "protocol/versions/protocol-v0.2.0.txt.minisig")).equals(sigFile)).toBe(true);
    const lines = sigFile.toString("utf8").split("\n");
    const sig = Buffer.from(lines[1]!, "base64");
    expect(sig.length).toBe(74);
    expect(sig.subarray(2, 10).equals(pub.subarray(2, 10))).toBe(true);
    const alg = sig.subarray(0, 2).toString("latin1");
    const signed = alg === "ED" ? createHash("blake2b512").update(msg).digest() : msg;
    expect(["Ed", "ED"]).toContain(alg);
    expect(verify(null, signed, key, sig.subarray(10))).toBe(true);
    expect(verify(null, Buffer.concat([msg, Buffer.from("x")]), key, sig.subarray(10))).toBe(false);
    const trusted = lines[2]!.replace(/^trusted comment: /, "");
    expect(trusted).toContain("file:protocol.txt");
    expect(verify(null, Buffer.concat([sig.subarray(10), Buffer.from(trusted, "utf8")]), key, Buffer.from(lines[3]!, "base64"))).toBe(true);
    // The same key is published in README.md and config/project.json (feeds /api/v1/status and the site).
    expect(readFileSync(join(root, "README.md"), "utf8")).toContain(pubLine);
    expect(JSON.parse(readFileSync(join(root, "config/project.json"), "utf8")).minisignPubkey).toBe(pubLine);
  });
  it("the PR template's protocol_version matches protocol.txt and config", () => {
    const version = /^Version: (\S+)$/m.exec(readFileSync(join(root, "protocol/protocol.txt"), "utf8"))![1];
    const tpl = readFileSync(join(root, ".github/pull_request_template.md"), "utf8");
    expect([...tpl.matchAll(/protocol_version:\s*(\S+)/g)].map((m) => m[1])).toEqual([version]);
    expect(JSON.parse(readFileSync(join(root, "config/project.json"), "utf8")).protocolVersion).toBe(version);
  });
  it("no doc or page claims a signing state that can go stale (outside report, session 4)", () => {
    for (const f of ["README.md", "protocol/README.md", "site/src/pages/join.astro", "site/src/pages/status/index.astro"]) {
      expect(readFileSync(join(root, f), "utf8"), f).not.toMatch(/\bunsigned\b|\buntagged\b|not yet tagged|not yet signed/i);
    }
  });
  it("has one template per task kind", () => {
    const files = readdirSync(join(root, "protocol/templates")).sort();
    expect(files).toEqual([...TASK_KINDS].map((k) => `${k}.md`).sort());
  });
});
