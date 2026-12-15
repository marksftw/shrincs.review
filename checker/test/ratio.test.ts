import { describe, expect, it } from "vitest";
import { meetsRatio } from "../src/derive.ts";

describe("meetsRatio (ADR 0008)", () => {
  it("treats 0.67 as two-thirds", () => {
    expect(meetsRatio(2, 3, 0.67)).toBe(true);
    expect(meetsRatio(3, 5, 0.67)).toBe(false);
  });
  it("0.75 accept ratio", () => {
    expect(meetsRatio(3, 4, 0.75)).toBe(true);
    expect(meetsRatio(4, 6, 0.75)).toBe(false);
  });
  it("no reviews never meets", () => expect(meetsRatio(0, 0, 0.5)).toBe(false));
});
