// The step kit's range grammar (public/js/shrincs-steps.js): which steps a part with data-on is active in, and the
// one state it has at each step. The browser behaviour is covered by tests/e2e/steps.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const script = readFileSync(join(__dirname, "../public/js/shrincs-steps.js"), "utf8");
const sandbox: Record<string, unknown> = {};
runInNewContext(script, { globalThis: sandbox, window: undefined });
const { parse, stateOf } = (sandbox as { ShrincsSteps: { parse: (s: unknown) => [number, number][]; stateOf: (r: [number, number][], step: number) => string } }).ShrincsSteps;
const states = (spec: string, count = 6) => Array.from({ length: count }, (_, i) => stateOf(parse(spec), i + 1)[0]).join("");

describe("step kit: data-on", () => {
  it("reads one step, a range, an open range on either side and a list", () => {
    expect(JSON.stringify(parse("3"))).toBe("[[3,3]]");
    expect(JSON.stringify(parse("2-5"))).toBe("[[2,5]]");
    expect(parse("3-")).toEqual([[3, Infinity]]);
    expect(JSON.stringify(parse("-2"))).toBe("[[1,2]]");
    expect(parse(" 1 , 4-5 ,6- ")).toEqual([[1, 1], [4, 5], [6, Infinity]]);
  });
  it("drops what it cannot read instead of failing", () => {
    for (const bad of ["", "-", "x", "2 5", "1.5", "a-b", null, undefined]) expect(parse(bad)).toEqual([]);
    expect(JSON.stringify(parse("2,x,4"))).toBe("[[2,2],[4,4]]");
  });
  it("gives every part one state per step: wait before its first step, on inside a range, past after it was on", () => {
    expect(states("3")).toBe("wwoppp");
    expect(states("2-5")).toBe("woooop");
    expect(states("3-")).toBe("wwoooo");
    expect(states("-2")).toBe("oopppp");
    expect(states("1,4")).toBe("oppopp"); // between two ranges it has been on: past, not wait
    expect(states("")).toBe("wwwwww"); // an unreadable data-on never turns on
  });
  it("can be loaded without a document (no errors when there is nothing to drive)", () => {
    expect(typeof parse).toBe("function");
  });
});
