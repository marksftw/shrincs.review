// The server-rendered frame (site/src/lib/merkle.ts) and the browser animation (public/js/merkle-hero.js) share one model.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { BUILD, DEPTH, LEAVES, R1_LONGEST, R2_LONGEST, STATIC_TICK, TICK_MS, VIEW, auth, cycleLength, frame, nodes, path } from "../src/lib/merkle.ts";

const script = readFileSync(join(__dirname, "../public/js/merkle-hero.js"), "utf8");
const sandbox: Record<string, unknown> = {};
runInNewContext(script, { globalThis: sandbox, window: undefined });
const jsFrame = (sandbox as { MerkleHeroFrame: (t: number) => unknown }).MerkleHeroFrame;
// The word the site must not use and its abbreviation, assembled from pieces so that a search of the repository
// for either finds only real occurrences.
const BANNED = new RegExp(`${["quan", "tum"].join("")}|${["P", "QC"].join("")}`, "i");

describe("merkle hero model", () => {
  it("is an unbalanced comb: leaf k's path has min(k,6)+2 nodes and as many sibling hashes as edges", () => {
    for (let k = 0; k < 8; k++) { expect(path(k)).toHaveLength(Math.min(k, 6) + 2); expect(auth(k)).toHaveLength(path(k).length - 1); }
  });
  it("leans left, as the specification's unbalanced shape does: leaves hang right, the last leaf takes the left", () => {
    const N = nodes(), by = Object.fromEntries(N.map((n) => [n.id, n]));
    expect(N).toHaveLength(LEAVES + DEPTH);
    for (let j = 1; j < DEPTH; j++) expect(by[`s${j}`].x).toBeLessThan(by[`s${j - 1}`].x);
    for (let k = 0; k < DEPTH; k++) { expect(by[`l${k}`].x).toBeGreaterThan(by[by[`l${k}`].parent!].x); expect(by[`l${k}`].level).toBe(k + 1); }
    expect(by[`l${DEPTH}`].x).toBeLessThan(by[`s${DEPTH - 1}`].x);
    expect(by[`l${DEPTH}`].level).toBe(by[`l${DEPTH - 1}`].level);
    // Everything, with room for the labels under the leaves, stays inside the viewBox.
    for (const n of N) { expect(n.x).toBeGreaterThan(40); expect(n.x).toBeLessThan(VIEW.w - 40); expect(n.y).toBeGreaterThan(20); expect(n.y).toBeLessThan(VIEW.h - 36); }
  });
  it("static frame: counter 3 mid-signing, counters 0 to 2 spent, root not yet verified", () => {
    const f = frame(STATIC_TICK);
    expect(f.phase).toBe("sign");
    expect(f.r1).toBe("AUTH PATH · depth 4 · 4 sibling hashes");
    expect(f.r2).toBe("Hashing up from leaf #3 to the root.");
    for (const id of ["l0", "l1", "l2"]) { expect(f.cls[id]).toContain("spent"); expect(f.cls[id]).toContain("auth"); }
    expect(f.cls.l3).toEqual(["path", "key"]);
    expect(f.cls.s3).toEqual(["path"]);
    expect(f.cls.s4).toEqual(["auth"]);
    expect(f.cls.s0).toEqual([]);
    expect(f.edgeOn).toEqual(["l3"]);
    expect(f.leafText.l2).toBe("#2 spent");
    expect(f.leafText.l3).toBe("#3");
  });
  it("each signature: key, sibling hashes, path up to the root, verified, then spent", () => {
    let t = BUILD;
    for (let k = 0; k < LEAVES; k++) {
      const P = path(k);
      expect(frame(t).r1).toBe(`SIGN · counter ${k} · one-time key #${k}`);
      expect(frame(t).cls[`l${k}`]).toEqual(["key"]);
      for (const id of auth(k)) expect(frame(t + 1).cls[id]).toContain("auth");
      for (let i = 0; i < P.length; i++) expect(frame(t + 2 + i).cls[P[i]]).toContain("path");
      expect(frame(t + 1 + P.length).cls.s0).not.toContain("ok");
      const done = frame(t + 2 + P.length);
      expect(done.r1).toBe(`VERIFY · counter ${k} · VALID`);
      expect(done.cls.s0).toContain("ok");
      t += 4 + P.length;
      expect(frame(t).cls[`l${k}`]).toContain("spent");
      expect(frame(t).leafText[`l${k}`]).toBe(`#${k} spent`);
    }
    expect(t).toBe(cycleLength() - 3);
  });
  it("starts by building the tree top-down", () => {
    expect(frame(0).cls.s0).toEqual([]);
    expect(frame(0).cls.s1).toEqual(["hidden"]);
    expect(frame(0).r1).toBe("BUILD · level 0 of 7");
    expect(frame(3).cls.l2).toEqual([]);
    expect(frame(3).cls.l3).toEqual(["hidden"]);
    for (const id of Object.keys(frame(BUILD - 1).cls)) expect(frame(BUILD - 1).cls[id]).toEqual([]);
  });
  it("ends with all leaves spent and the stateless note, then resets", () => {
    const end = frame(cycleLength() - 1);
    expect(end.r1).toBe("ALL 8 LEAVES SPENT");
    expect(end.r2).toContain("stateless path");
    expect(end.r2).toContain("5,777 bytes");
    expect(frame(cycleLength()).phase).toBe("build");
  });
  it("the reserved readout lines are the longest ones, and no frame mentions what the site must not", () => {
    for (let t = 0; t < cycleLength(); t++) {
      const f = frame(t);
      expect(f.r1.length).toBeLessThanOrEqual(R1_LONGEST.length);
      expect(f.r2.length).toBeLessThanOrEqual(R2_LONGEST.length);
      expect(`${f.r1} ${f.r2}`).not.toMatch(BANNED);
    }
    // One line of 13px mono in the figure at 1360px of content: about 80 characters.
    expect(R2_LONGEST.length).toBeLessThanOrEqual(66);
  });
  it("browser script matches the server model on every tick, and steps at the same pace", () => {
    for (let t = 0; t < cycleLength(); t++) expect(JSON.parse(JSON.stringify(jsFrame(t)))).toEqual(frame(t));
    expect(TICK_MS).toBe(500);
    expect(script).toContain(`TICK_MS = ${TICK_MS}`);
  });
});
