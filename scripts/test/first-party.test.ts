// Owner decision 2026-12-11 (ADR 0023, protocol 0.3.0 section 2.3): the clean-room exemption names exactly
// `shrincsnet/bitcoin-dev` and nothing else, in code, in pins and in the protocol text. Pins of that repository may
// carry `first_party: true` in any baseline (one node pin per baseline); no pin of another repository may.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";
import { FIRST_PARTY_REPOS, isFirstPartyRepo } from "../../checker/src/first-party.ts";
import { validateRecord } from "../../checker/src/schema.ts";

const root = resolve(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");
const SISTERS = ["shrincsnet/rust-miniscript-dev", "shrincsnet/bdk-dev", "shrincsnet/mempool"];

function pins(): { path: string; data: Record<string, unknown>; body: string }[] {
  const out = [];
  for (const b of readdirSync(join(root, "baseline"), { withFileTypes: true })) {
    if (!b.isDirectory()) continue;
    for (const f of readdirSync(join(root, "baseline", b.name))) {
      if (!/^PIN-.*\.md$/.test(f)) continue;
      const path = `baseline/${b.name}/${f}`;
      const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(path));
      if (m) out.push({ path, data: parse(m[1]!) as Record<string, unknown>, body: m[2]! });
    }
  }
  return out;
}

describe("first-party exemption (ADR 0023)", () => {
  it("the code list is exactly shrincsnet/bitcoin-dev", () => {
    expect([...FIRST_PARTY_REPOS]).toEqual(["shrincsnet/bitcoin-dev"]);
    expect(isFirstPartyRepo("shrincsnet/bitcoin-dev")).toBe(true);
    expect(isFirstPartyRepo("ShrincsNet/Bitcoin-Dev")).toBe(true);
    for (const r of [...SISTERS, "shrincsnet/shrincs.review", "shrincsnet/bitcoin", "shrincsnet/bitcoin-dev-2", "shrincsnet/bitcoin-dev/x", "other/bitcoin-dev", "bitcoin/bitcoin", "SHRINCS/shrincs-bip", "SHRINCS/bips", ""]) {
      expect(isFirstPartyRepo(r), r).toBe(false);
    }
  });

  it("first_party: true only on as-deployed pins of the first-party repo, at most one per baseline", () => {
    // The flag belongs to the repository, not to one baseline: each baseline that pins the node carries it once
    // (PIN-R1-net-node today; a later baseline's node pin, e.g. PIN-R2-net-node, is equally valid).
    const fp = pins().filter((p) => p.data.first_party === true);
    expect(fp.map((p) => p.data.id)).toContain("PIN-R1-net-node");
    const perBaseline = new Map<string, string[]>();
    for (const p of fp) {
      expect(isFirstPartyRepo(String(p.data.repo)), p.path).toBe(true);
      expect(p.data.repo, p.path).toBe("shrincsnet/bitcoin-dev");
      expect(p.data.lane, p.path).toBe("as-deployed");
      expect(validateRecord("baseline-pin", p).filter((i) => i.level === "error"), p.path).toEqual([]);
      const dir = p.path.split("/")[1]!;
      perBaseline.set(dir, [...(perBaseline.get(dir) ?? []), String(p.data.id)]);
    }
    for (const [dir, ids] of perBaseline) expect(ids, `baseline/${dir}`).toHaveLength(1);
    const node = pins().find((p) => p.data.id === "PIN-R1-net-node")!;
    expect(node.data.first_party).toBe(true);
    expect(validateRecord("baseline-pin", node).filter((i) => i.level === "error")).toEqual([]);
  });

  it("the validator rejects first_party on any other repo or lane", () => {
    const all = pins();
    for (const id of ["PIN-R1-net-wallet", "PIN-R1-net-miniscript", "PIN-R1-net-explorer", "PIN-R1-bip"]) {
      const p = all.find((x) => x.data.id === id)!;
      const rules = validateRecord("baseline-pin", { ...p, data: { ...p.data, first_party: true } }).map((i) => i.rule);
      expect(rules, id).toContain("pin.first-party");
    }
    const node = all.find((x) => x.data.id === "PIN-R1-net-node")!;
    expect(validateRecord("baseline-pin", { ...node, data: { ...node.data, lane: "spec" } }).map((i) => i.rule)).toContain("pin.first-party");
    expect(validateRecord("baseline-pin", { ...node, data: { ...node.data, first_party: "yes" } }).map((i) => i.rule)).not.toContain("pin.first-party");
  });

  it("protocol 2.3, A8 and A9 name only shrincsnet/bitcoin-dev; the sister forks are explicitly not covered", () => {
    const p = read("protocol/protocol.txt");
    const sec = flat(p.slice(p.indexOf("2.3  First-party exemption"), p.indexOf("PART 3.")));
    expect(sec).toContain("2.3 First-party exemption: shrincsnet/bitcoin-dev");
    expect(sec).toContain("For that one repository, and no other");
    const named = new Set([...sec.matchAll(/shrincsnet\/[A-Za-z0-9_.-]+[A-Za-z0-9_-]/g)].map((m) => m[0]));
    expect([...named].sort()).toEqual(["shrincsnet/bitcoin-dev", ...SISTERS].sort());
    expect(sec).toContain("shrincsnet/rust-miniscript-dev, shrincsnet/bdk-dev and shrincsnet/mempool are NOT covered");
    const a8 = flat(p.slice(p.indexOf("A8. "), p.indexOf("A10. ")));
    expect([...new Set([...a8.matchAll(/shrincsnet\/[A-Za-z0-9_.-]+[A-Za-z0-9_-]/g)].map((m) => m[0]))]).toEqual(["shrincsnet/bitcoin-dev"]);
    expect(a8).toContain("rust-miniscript-dev, bdk-dev and mempool stay read-only");
    expect(a8).toContain("Humans merge it");
    expect(a8).toContain('"Signed-off-by:"');
    // F4 unchanged; F3 still forbids prebuilt binaries.
    expect(flat(p)).toContain("F4. NO WRITES OUTSIDE THE SHRINCSNET ORGANISATION.");
    expect(flat(p)).toContain("F3. Never run prebuilt binaries from upstream repositories, including the release binaries offered for shrincsnet/bitcoin-dev.");
  });

  it("AGENTS.md, CONTRIBUTING and THIRD_PARTY describe the same single exemption", () => {
    for (const f of ["AGENTS.md", "CONTRIBUTING.md", "baseline/THIRD_PARTY.md"]) {
      const t = flat(read(f));
      expect(t, f).toContain("ADR 0023");
      expect(t, f).toContain("shrincsnet/bitcoin-dev");
      expect(t, f).toMatch(/rust-miniscript-dev`?,? `?(shrincsnet\/)?bdk-dev`? and `?(shrincsnet\/)?mempool`? (are not|stay|are \*\*not\*\*)/);
    }
  });
});
