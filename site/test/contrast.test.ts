// WCAG contrast from the shipped tokens (site/src/styles/global.css, "tokens:dark", "tokens:light" and
// "tokens:fixed" blocks): body text >= 7:1 on its background, other text >= 4.5:1, UI and graphics >= 3:1, in both
// themes (session 17). The fixed block holds the primary button, which is the same in both themes.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "../src/styles/global.css"), "utf8");
function block(name: string): Record<string, string> {
  const m = css.match(new RegExp(`/\\* tokens:${name} \\*/([\\s\\S]*?)/\\* end tokens:${name} \\*/`));
  if (!m) throw new Error(`tokens:${name} block missing`);
  return Object.fromEntries([...m[1].matchAll(/--color-([a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((x) => [x[1], x[2]]));
}
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const fixed = block("fixed");
const KNOWN = { themed: ["paper", "panel", "line", "line-strong", "ink", "muted", "accent", "accent-text", "good", "spent", "bad", "graphic"], fixed: ["primary", "primary-hover", "on-accent"] };

describe("contrast, primary button (both themes)", () => {
  it("is amber #E0A33A with #121417 text", () => {
    expect(fixed.primary).toBe("#E0A33A");
    expect(fixed["on-accent"]).toBe("#121417");
  });
  it("has every fixed token and no token without a check", () => {
    expect(Object.keys(fixed).sort()).toEqual([...KNOWN.fixed].sort());
  });
  it("text >= 7:1 on the fill", () => expect(ratio(fixed["on-accent"], fixed.primary)).toBeGreaterThanOrEqual(7));
  it("text >= 7:1 on the hover fill", () => expect(ratio(fixed["on-accent"], fixed["primary-hover"])).toBeGreaterThanOrEqual(7));
});

for (const theme of ["dark", "light"] as const) {
  describe(`contrast, ${theme} theme`, () => {
    const t = block(theme);
    const surfaces = { bg: t.paper, panel: t.panel };
    it("has every token and no token without a check", () => {
      for (const k of KNOWN.themed) expect(t[k], k).toMatch(/^#/);
      expect(Object.keys(t).sort()).toEqual([...KNOWN.themed].sort());
    });
    for (const [sname, s] of Object.entries(surfaces)) {
      it(`body text >= 7:1 on ${sname}`, () => expect(ratio(t.ink, s)).toBeGreaterThanOrEqual(7));
      for (const k of ["muted", "accent-text", "good", "bad"]) it(`${k} text >= 4.5:1 on ${sname}`, () => expect(ratio(t[k], s)).toBeGreaterThanOrEqual(4.5));
      for (const k of ["accent", "graphic", "good", "bad"]) it(`${k} graphic >= 3:1 on ${sname}`, () => expect(ratio(t[k], s)).toBeGreaterThanOrEqual(3));
    }
    // The primary button's outline is --color-accent, checked above as a graphic (>= 3:1): it is what separates the
    // amber fill from a white panel in the light theme. Its text is checked in the fixed block.
  });
}

describe("no purple", () => {
  it("the site stylesheets carry no old violet or night hues, no rgba tints and no gradients", () => {
    const all = readdirSync(join(__dirname, "../src/styles")).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(__dirname, "../src/styles", f), "utf8")).join("\n").toLowerCase();
    for (const old of ["rgba(", "gradient(", "#0c0a22", "#17133f", "#221c5a", "#b9a3ff", "#3b3478", "#c4bce8", "185, 163, 255", "76, 56, 180"]) expect(all).not.toContain(old);
  });
});
