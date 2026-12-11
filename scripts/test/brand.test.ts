import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { crc32, generate, MANIFEST, manifestText, OG, ROOT, sha256 } from "../brand/generate.ts";

// The brand assets are generated from committed geometry (scripts/brand/generate.ts). Running the generator here
// (Node) must give the same bytes as the committed files written by `bun scripts/brand/generate.ts`.
const files = generate();

function parsePng(b: Uint8Array) {
  const buf = Buffer.from(b);
  expect([...buf.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  const chunks: { type: string; data: Buffer }[] = [];
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o), type = buf.toString("latin1", o + 4, o + 8), data = buf.subarray(o + 8, o + 8 + len);
    expect(buf.readUInt32BE(o + 8 + len)).toBe(crc32(buf.subarray(o + 4, o + 8 + len)));
    chunks.push({ type, data });
    o += 12 + len;
  }
  expect(chunks[0]!.type).toBe("IHDR");
  expect(chunks.at(-1)!.type).toBe("IEND");
  const ihdr = chunks[0]!.data;
  const info = { width: ihdr.readUInt32BE(0), height: ihdr.readUInt32BE(4), depth: ihdr[8]!, colorType: ihdr[9]! };
  const raw = inflateSync(Buffer.concat(chunks.filter((c) => c.type === "IDAT").map((c) => c.data)));
  return { ...info, raw };
}

describe("brand assets", () => {
  it("the generator reproduces the committed files byte for byte", () => {
    for (const [path, bytes] of files) expect(sha256(readFileSync(join(ROOT, path))), path).toBe(sha256(bytes));
  });

  it("the committed manifest lists every generated file with its sha256", () => {
    expect(readFileSync(join(ROOT, MANIFEST), "utf8")).toBe(manifestText(files));
    expect([...files.keys()].sort()).toEqual(["site/brand/og.svg", "site/public/apple-touch-icon.png", "site/public/favicon-32.png", "site/public/favicon.svg", "site/public/og.png"]);
  });

  it.each([
    ["site/public/og.png", OG.width, OG.height],
    ["site/public/favicon-32.png", 32, 32],
    ["site/public/apple-touch-icon.png", 180, 180],
  ])("%s is a valid %ix%i PNG that node:zlib decodes", (path, w, h) => {
    const png = parsePng(readFileSync(join(ROOT, path)));
    expect([png.width, png.height, png.depth]).toEqual([w, h, 8]);
    const bpp = png.colorType === 6 ? 4 : 3;
    expect(png.raw.length).toBe(h * (w * bpp + 1));
    for (let y = 0; y < h; y++) expect(png.raw[y * (w * bpp + 1)]).toBe(0); // filter byte
  });

  it("the share image is opaque, the apple touch icon is opaque, the favicon has transparent corners", () => {
    expect(parsePng(files.get("site/public/og.png")!).colorType).toBe(2);
    expect(parsePng(files.get("site/public/apple-touch-icon.png")!).colorType).toBe(2);
    const fav = parsePng(files.get("site/public/favicon-32.png")!);
    expect(fav.colorType).toBe(6);
    expect(fav.raw[1 + 3]).toBe(0); // top-left pixel alpha
  });

  it("the SVGs carry the same text as the design, with no fonts, scripts or styles", () => {
    const og = new TextDecoder().decode(files.get("site/brand/og.svg")!);
    expect(og).toContain('viewBox="0 0 1200 630"');
    expect(og).toContain("<title>shrincs.review: Open security review of SHRINCS</title>");
    for (const svg of [og, new TextDecoder().decode(files.get("site/public/favicon.svg")!)]) {
      expect(svg).not.toMatch(/<script|<style|style=|<text|font-family|href=/);
    }
  });
});
