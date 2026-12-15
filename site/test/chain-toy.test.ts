// The toy one-time key behind FigChainSteps.astro and FigReuse.astro (site/src/components/shrincs/chain-toy.ts):
// the digits the two figures draw, and the counts FigReuse prints ("44 sets", "32 of the other 42", "none").
import { describe, expect, it } from "vitest";
import { FIRST, HIGHER, SECOND, THIRD, TOP, bitPairs, digitSets, forgeable, hashesToTop, lowest, reachable, same, sum } from "../src/components/shrincs/chain-toy.ts";

describe("chain toy: the specification's example", () => {
  it("is four chains of length four with the digits 3 1 0 2, which are the bits 11 01 00 10", () => {
    expect(TOP).toBe(3);
    expect([...FIRST]).toEqual([3, 1, 0, 2]);
    expect(bitPairs(FIRST)).toEqual(["11", "01", "00", "10"]);
    expect(parseInt(bitPairs(FIRST).join(""), 2)).toBe(0xd2); // one 8-bit message
  });
  it("leaves the verifier 0, 2, 3 and 1 hashes to reach the public key", () => {
    expect(hashesToTop(FIRST)).toEqual([0, 2, 3, 1]);
  });
  it("has a higher variation that needs one extra hash and no secret, and breaks the fixed total", () => {
    const raised = HIGHER.map((d, c) => d - FIRST[c]!);
    expect(raised).toEqual([0, 1, 0, 0]);
    expect(reachable(HIGHER, [FIRST])).toBe(true);
    expect([sum(FIRST), sum(HIGHER)]).toEqual([6, 7]);
  });
});

describe("chain toy: reuse", () => {
  it("uses three different messages with one total", () => {
    expect([sum(FIRST), sum(SECOND), sum(THIRD)]).toEqual([6, 6, 6]);
    expect(same(THIRD, FIRST) || same(THIRD, SECOND) || same(FIRST, SECOND)).toBe(false);
  });
  it("pools the lower revealed row of each chain: 0 1 0 0", () => {
    expect(lowest([FIRST, SECOND])).toEqual([0, 1, 0, 0]);
    expect(lowest([FIRST])).toEqual([...FIRST]);
  });
  it("reaches the third message from the two signatures together, and from neither alone", () => {
    expect(reachable(THIRD, [FIRST, SECOND])).toBe(true);
    expect(reachable(THIRD, [FIRST])).toBe(false);
    expect(reachable(THIRD, [SECOND])).toBe(false);
    expect(THIRD.map((d, c) => d - lowest([FIRST, SECOND])[c]!)).toEqual([1, 1, 2, 1]);
  });
  it("counts 44 digit sets with total 6; none forgeable from one signature; 32 of the other 42 from the two", () => {
    const all = digitSets(6);
    expect(all.length).toBe(44);
    expect(new Set(all.map((d) => d.join(""))).size).toBe(44);
    for (const one of all) expect(forgeable([one])).toEqual([]); // true of every single signature, not only the drawn one
    const forged = forgeable([FIRST, SECOND]);
    expect(forged.length).toBe(32);
    expect(all.length - 2).toBe(42);
    expect(forged.some((d) => same(d, THIRD))).toBe(true);
    expect(forged.some((d) => same(d, FIRST) || same(d, SECOND))).toBe(false);
  });
  it("refuses signed sets with different totals", () => {
    expect(() => forgeable([FIRST, HIGHER])).toThrow();
  });
});
