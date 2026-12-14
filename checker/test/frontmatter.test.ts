import { describe, expect, it } from "vitest";
import { parseFrontMatter } from "../src/frontmatter.ts";

describe("parseFrontMatter", () => {
  it("parses a mapping and body", () => {
    const r = parseFrontMatter("---\nid: CON-x\n---\nbody\n");
    expect(r.data.id).toBe("CON-x");
    expect(r.body).toBe("body\n");
  });
  it("rejects bidi control characters in front matter", () => {
    expect(() => parseFrontMatter("---\ntitle: a‮b\n---\n")).toThrow(/control/);
  });
});
