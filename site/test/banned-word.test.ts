// Hard rule 1 of the redesign, checked at the source: nothing under site/src or site/public/js names the kind of
// computer that hash-based signatures are meant to outlast, or abbreviates the "post-..." term. This covers what the
// e2e check (tests/e2e/banned-word.spec.ts) cannot see: copy in a branch the fixture build does not render, comments
// that reach the HTML, and scripts. The site says "post elliptic curve cryptography" instead.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SITE = join(__dirname, "..");
// The word is built here so that a search of the repository for it finds only real occurrences.
const WORD = new RegExp(["quan", "tum"].join(""), "i");
const ABBREVIATION = new RegExp(["p", "q", "c"].join(""), "gi");

// The one place the letters may stand: a baseline pin key, an identifier this site does not author, in the licence
// table of the About page. Listed by file and exact spelling; anything else fails.
const PINNED_IDENTIFIERS: Record<string, string[]> = {
  "src/components/about/Licenses.astro": [`impl-applied${["p", "q", "c"].join("")}`],
};

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
}
const sources = [...files(join(SITE, "src")), ...files(join(SITE, "public", "js"))].map((path) => ({ name: relative(SITE, path).split("\\").join("/"), text: readFileSync(path, "utf8") }));

describe("the banned word, in the site's source", () => {
  it("finds the source files", () => {
    expect(sources.length).toBeGreaterThan(80);
    expect(sources.map((s) => s.name)).toContain("src/layouts/Base.astro");
    expect(sources.map((s) => s.name)).toContain("public/js/theme.js");
  });

  it("no file names that kind of computer", () => {
    expect(sources.filter((s) => WORD.test(s.text)).map((s) => s.name)).toEqual([]);
  });

  it("no file uses the abbreviation, except the listed pin key", () => {
    const hits: string[] = [];
    for (const s of sources) {
      let text = s.text;
      for (const id of PINNED_IDENTIFIERS[s.name] ?? []) text = text.split(id).join("");
      for (const m of text.matchAll(ABBREVIATION)) hits.push(`${s.name}: ...${text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, " ")}...`);
    }
    expect(hits).toEqual([]);
  });

  it("every listed exception is still there, so the list cannot go stale", () => {
    for (const [name, ids] of Object.entries(PINNED_IDENTIFIERS)) {
      const source = sources.find((s) => s.name === name);
      expect(source, name).toBeDefined();
      for (const id of ids) expect(source!.text, `${name}: ${id}`).toContain(id);
    }
  });
});
