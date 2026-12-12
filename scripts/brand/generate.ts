// Brand assets for the static site: the share image (og.png, 1200x630) and the icon set (favicon.svg,
// favicon-32.png, apple-touch-icon.png), plus site/brand/og.svg as the design reference.
//
// The share image is the site's own look: its dark background, its title and tagline, and the drawing of the home
// page's Fig. 1, the specification's unbalanced Merkle tree with one signature's path hashed up to the root. The
// colours are the dark theme's tokens (site/src/styles/global.css); the icons are the accent tile of its buttons.
//
// Everything comes from the geometry in this file: a tiny stroke font for the glyphs we need, rectangles and
// stroked polylines. The same geometry is written out as SVG and rasterised here (4x4 or 8x8 supersampling, exact
// union per sample), so the SVG and the PNG depict the same design. No fonts, no network, no dependencies.
//
// The PNG encoder is our own (stored filter 0, fixed-Huffman deflate with run matches, CRC-32, Adler-32) because
// node:zlib's deflate output differs between Node and Bun; this way `bun` and `vitest` (Node) give byte-identical
// files. Only IEEE-exact arithmetic (+ - * /, floor, ceil, round) is used, never Math.sin/cos/sqrt.
//
// Regenerate: bun scripts/brand/generate.ts        (writes the files and site/brand/SHA256SUMS)
// Verify:     bun scripts/brand/generate.ts --check (exits 1 if any committed file differs)
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

type Pt = [number, number];
interface Glyph {
  w: number;
  paths: Pt[][];
}
type Rgb = [number, number, number];
type Shape = { kind: "rect"; x: number; y: number; w: number; h: number; r: number; color: Rgb } | { kind: "stroke"; paths: Pt[][]; width: number; color: Rgb };
interface Scene {
  w: number;
  h: number;
  label: string;
  shapes: Shape[];
}

// The dark theme's tokens: --bg, --line-strong, --text, --muted, --accent, --ok, --spent; `path` is the accent at
// about a third over the background, the fill of a hash on the path in Fig. 1.
export const COLORS = {
  bg: [14, 16, 19] as Rgb, line: [58, 64, 72] as Rgb, ink: [230, 228, 223] as Rgb, soft: [160, 166, 173] as Rgb,
  accent: [224, 163, 58] as Rgb, path: [77, 60, 31] as Rgb, ok: [99, 185, 127] as Rgb, spent: [74, 80, 88] as Rgb,
};
export const TITLE = "shrincs.review";
export const TAGLINE = "Open security review of SHRINCS";
/** The tree of the home page's Fig. 1: eight one-time keys, three spent, the fourth signing. */
export const TREE = { leaves: 8, signing: 3 };
export const OG = { width: 1200, height: 630 };

// ---- stroke font ------------------------------------------------------------------------------------------
// Units: baseline y = 0, y grows downwards, x-height 4, cap height and ascender 6, descender 2.

const KAPPA = 0.5523;
const DIRS: Pt[] = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // angle 0 right, 1 bottom, 2 left, 3 top (clockwise on screen)

/** Points along an ellipse from `from` to `to`, angles in quarter turns (each quarter is one cubic Bezier). */
function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Pt[] {
  const at = (k: number): Pt => [cx + rx * DIRS[k]![0], cy + ry * DIRS[k]![1]];
  const tan = (k: number): Pt => [rx * DIRS[(k + 1) % 4]![0], ry * DIRS[(k + 1) % 4]![1]];
  const quarter = (k: number, t: number): Pt => {
    const p0 = at(k), p3 = at((k + 1) % 4), t0 = tan(k), t3 = tan((k + 1) % 4);
    const p1: Pt = [p0[0] + KAPPA * t0[0], p0[1] + KAPPA * t0[1]];
    const p2: Pt = [p3[0] - KAPPA * t3[0], p3[1] - KAPPA * t3[1]];
    const m = 1 - t;
    const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  };
  const span = to - from;
  const n = Math.max(2, Math.ceil(Math.abs(span) * 16));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = from + (span * i) / n;
    const k = Math.floor(a);
    out.push(quarter(((k % 4) + 4) % 4, a - k));
  }
  return out;
}

const dot = (x: number, y: number): Pt[] => [[x, y], [x, y]];
const sShape = (cx: number, r: number, h: number): Pt[] => {
  const ry = h / 4;
  return [...arc(cx, -3 * ry, r, ry, 3.65, 1), ...arc(cx, -ry, r, ry, 3, 5.35).slice(1)];
};
const arch: Pt[] = [...arc(1.5, -2.5, 1.5, 1.5, 2, 4), [3, 0]];

const GLYPH_PATHS: Record<string, Pt[][]> = {
  " ": [],
  ".": [dot(0, 0)],
  c: [arc(1.5, -2, 1.5, 2, 0.55, 3.45)],
  e: [[[0.05, -2], [3, -2], ...arc(1.5, -2, 1.5, 2, 4, 0.6).slice(1)]],
  f: [[[0.9, 0], [0.9, -4.6], ...arc(2, -4.6, 1.1, 1.1, 2, 3.6).slice(1)], [[0, -4], [2.3, -4]]],
  h: [[[0, -6], [0, 0]], arch],
  i: [[[0, -4], [0, 0]], dot(0, -5.7)],
  n: [[[0, -4], [0, 0]], arch],
  o: [arc(1.5, -2, 1.5, 2, 0, 4)],
  p: [[[0, -4], [0, 2]], arc(1.5, -2, 1.5, 2, 0, 4)],
  r: [[[0, -4], [0, 0]], arc(1.7, -2.4, 1.7, 1.6, 2, 3.55)],
  s: [sShape(1.4, 1.4, 4)],
  t: [[[0.9, -5.6], ...arc(1.9, -1, 1, 1, 2, 0.8)], [[0, -4], [2.2, -4]]],
  u: [[[0, -4], ...arc(1.5, -1.5, 1.5, 1.5, 2, 0)], [[3, -4], [3, 0]]],
  v: [[[0, -4], [1.5, 0], [3, -4]]],
  w: [[[0, -4], [1.1, 0], [2.2, -3.4], [3.3, 0], [4.4, -4]]],
  y: [[[0, -4], [1.533, 0]], [[3, -4], [0.8, 2]]],
  C: [arc(2.1, -3, 2.1, 3, 0.55, 3.45)],
  H: [[[0, -6], [0, 0]], [[3.4, -6], [3.4, 0]], [[0, -3], [3.4, -3]]],
  I: [[[0, -6], [0, 0]]],
  N: [[[0, 0], [0, -6], [3.4, 0], [3.4, -6]]],
  O: [arc(2.1, -3, 2.1, 3, 0, 4)],
  R: [[[0, 0], [0, -6], [1.8, -6], ...arc(1.8, -4.5, 1.6, 1.5, 3, 5).slice(1), [0, -3]], [[1.8, -3], [3.4, 0]]],
  S: [sShape(1.7, 1.7, 6)],
};

function glyph(ch: string): Glyph {
  const paths = GLYPH_PATHS[ch];
  if (!paths) throw new Error(`brand font has no glyph for ${JSON.stringify(ch)}`);
  if (ch === " ") return { w: 1.4, paths };
  let w = 0;
  for (const p of paths) for (const [x] of p) w = Math.max(w, x);
  return { w, paths };
}

const TRACKING = 1.25;
/** Advance width of a string in font units (stroke centrelines). */
export function textWidth(s: string): number {
  let w = 0;
  [...s].forEach((ch, i) => (w += glyph(ch).w + (i ? TRACKING : 0)));
  return w;
}

function text(s: string, x: number, baseline: number, scale: number, strokeUnits: number, color: Rgb): Shape {
  const paths: Pt[][] = [];
  let cx = x;
  for (const ch of s) {
    const g = glyph(ch);
    for (const p of g.paths) paths.push(p.map(([gx, gy]) => [cx + gx * scale, baseline + gy * scale] as Pt));
    cx += (g.w + TRACKING) * scale;
  }
  return { kind: "stroke", paths, width: strokeUnits * scale, color };
}

// ---- scenes -----------------------------------------------------------------------------------------------

const rect = (x: number, y: number, w: number, h: number, color: Rgb): Shape => ({ kind: "rect", x, y, w, h, r: 0, color });

/** A square node centred on `c`: a solid or dashed outline `t` thick around a fill, or the fill alone. */
function node(c: Pt, size: number, fill: Rgb, outline?: { color: Rgb; t: number; dashed?: boolean }): Shape[] {
  const x = c[0] - size / 2, y = c[1] - size / 2;
  if (!outline) return [rect(x, y, size, size, fill)];
  const { color, t } = outline;
  if (!outline.dashed) return [rect(x, y, size, size, color), rect(x + t, y + t, size - 2 * t, size - 2 * t, fill)];
  // Three dashes a side, the outer two closing the corners.
  const dash = (size - 2 * 4) / 3, out: Shape[] = [rect(x, y, size, size, fill)];
  for (let k = 0; k < 3; k++) {
    const o = k * (dash + 4);
    out.push(rect(x + o, y, dash, t, color), rect(x + o, y + size - t, dash, t, color), rect(x, y + o, t, dash, color), rect(x + size - t, y + o, t, dash, color));
  }
  return out;
}

/**
 * The drawing of the home page's Fig. 1 (site/src/lib/merkle.ts): an unbalanced tree in which every node on the
 * spine has the next spine node and one leaf as children. Leaf `signing` is the one-time key in use: the leaves
 * before it are spent, and its path is hashed up to the root with one sibling hash per level.
 */
function treeShapes(): Shape[] {
  const { leaves, signing } = TREE;
  const root: Pt = [1022, 96], down: Pt = [-58, 62], out: Pt = [88, 62], box = 32, t = 3;
  const last = leaves - 1; // the last leaf ends the spine
  const spine = (k: number): Pt => [root[0] + k * down[0], root[1] + k * down[1]];
  const leaf = (k: number): Pt => (k === last ? spine(last) : [spine(k)[0] + out[0], spine(k)[1] + out[1]]);
  const edges: Pt[][] = [], path: Pt[][] = [];
  for (let k = 0; k < last; k++) {
    (k < signing ? path : edges).push([spine(k), spine(k + 1)]);
    (k === signing ? path : edges).push([spine(k), leaf(k)]);
  }
  const shapes: Shape[] = [
    { kind: "stroke", paths: edges, width: 2.5, color: COLORS.line },
    { kind: "stroke", paths: path, width: 5, color: COLORS.accent },
  ];
  const amber = { color: COLORS.accent, t };
  for (let k = last; k >= 0; k--) {
    // Leaves: spent with a sibling-hash outline, the signing key filled, the rest unused.
    if (k < signing) shapes.push(...node(leaf(k), box, COLORS.spent, { ...amber, dashed: true }));
    else if (k === signing) shapes.push(...node(leaf(k), box, COLORS.accent));
    else shapes.push(...node(leaf(k), box, COLORS.bg, { color: COLORS.line, t }));
    // Spine: the root verified, the hashes on the path, the sibling hash under the signing key's parent, the rest.
    if (k === 0) shapes.push(...node(spine(0), box, COLORS.ok));
    else if (k <= signing) shapes.push(...node(spine(k), box, COLORS.path, amber));
    else if (k === signing + 1 && k < last) shapes.push(...node(spine(k), box, COLORS.bg, { ...amber, dashed: true }));
    else if (k < last) shapes.push(...node(spine(k), box, COLORS.bg, { color: COLORS.line, t }));
  }
  const label = "root", scale = 4, stroke = 0.7;
  shapes.push(text(label, root[0] - box / 2 - 18 - textWidth(label) * scale, root[1] + 2 * scale, scale, stroke, COLORS.soft));
  return shapes;
}

export function ogScene(): Scene {
  const { width: W, height: H } = OG;
  const left = 80, titleSpan = 590, tagSpan = 560;
  const titleStroke = 0.62, tagStroke = 0.72;
  const titleScale = titleSpan / (textWidth(TITLE) + titleStroke);
  const tagScale = tagSpan / (textWidth(TAGLINE) + tagStroke);
  return {
    w: W,
    h: H,
    label: `${TITLE}: ${TAGLINE}`,
    shapes: [
      rect(0, 0, W, H, COLORS.bg),
      ...treeShapes(),
      text(TITLE, left + (titleStroke * titleScale) / 2, 250, titleScale, titleStroke, COLORS.ink),
      rect(left, 290, 96, 8, COLORS.accent),
      text(TAGLINE, left + (tagStroke * tagScale) / 2, 352, tagScale, tagStroke, COLORS.soft),
    ],
  };
}

/** Where the icon's seven nodes sit, in 32nds of the icon: [x, y, size]. Leaf `ICON_TREE.signing` is the key in use. */
export const ICON_TREE = {
  root: [16, 6, 8] as const,
  mid: [[8, 16, 7], [24, 16, 7]] as const,
  leaves: [[4, 26, 6], [12, 26, 6], [20, 26, 6], [28, 26, 6]] as const,
  signing: 1,
};

/** Square icon: a small balanced Merkle tree on the background, the signing leaf and its path in the accent, the root verified. */
export function iconScene(size: number): Scene {
  const u = size / 32, { root, mid, leaves, signing } = ICON_TREE;
  const at = (n: readonly [number, number, number]): Pt => [n[0] * u, n[1] * u];
  const onPath = (m: number) => m === signing >> 1;
  const edges: Pt[][] = [], path: Pt[][] = [];
  mid.forEach((m, k) => (onPath(k) ? path : edges).push([at(root), at(m)]));
  leaves.forEach((l, k) => (k === signing ? path : edges).push([at(mid[k >> 1]!), at(l)]));
  return {
    w: size,
    h: size,
    label: TITLE,
    shapes: [
      rect(0, 0, size, size, COLORS.bg),
      { kind: "stroke", paths: edges, width: 1.5 * u, color: COLORS.line },
      { kind: "stroke", paths: path, width: 2 * u, color: COLORS.accent },
      ...leaves.flatMap((l, k) => node(at(l), l[2] * u, k === signing ? COLORS.accent : COLORS.soft)),
      ...mid.flatMap((m, k) => node(at(m), m[2] * u, onPath(k) ? COLORS.accent : COLORS.soft)),
      ...node(at(root), root[2] * u, COLORS.ok),
    ],
  };
}

// ---- SVG --------------------------------------------------------------------------------------------------

const num = (n: number): string => String(Math.round(n * 100) / 100);
const hex = (c: Rgb): string => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

export function toSvg(s: Scene): string {
  const body = s.shapes.map((sh) => {
    if (sh.kind === "rect") return `<rect x="${num(sh.x)}" y="${num(sh.y)}" width="${num(sh.w)}" height="${num(sh.h)}"${sh.r ? ` rx="${num(sh.r)}"` : ""} fill="${hex(sh.color)}"/>`;
    const d = sh.paths.map((p) => p.map(([x, y], i) => `${i ? "L" : "M"}${num(x)} ${num(y)}`).join("")).join("");
    return `<path d="${d}" fill="none" stroke="${hex(sh.color)}" stroke-width="${num(sh.width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" width="${s.w}" height="${s.h}" role="img" aria-label="${s.label}"><title>${s.label}</title>${body.join("")}</svg>\n`;
}

// ---- raster -----------------------------------------------------------------------------------------------

/** RGBA bytes (straight alpha). Each shape is rasterised to an exact per-sample coverage mask, then composited "over". */
export function rasterise(s: Scene, ss: number): Uint8Array {
  const { w: W, h: H } = s;
  const n = ss * ss;
  const mask = new Uint8Array(W * H * n);
  const pr = new Float64Array(W * H), pg = new Float64Array(W * H), pb = new Float64Array(W * H), pa = new Float64Array(W * H);
  const off = (i: number) => (i + 0.5) / ss;
  for (const sh of s.shapes) {
    mask.fill(0);
    let x0 = 0, y0 = 0, x1 = 0, y1 = 0;
    const touch = (ax: number, ay: number, bx: number, by: number) => {
      x0 = Math.min(x0, ax); y0 = Math.min(y0, ay); x1 = Math.max(x1, bx); y1 = Math.max(y1, by);
    };
    if (sh.kind === "rect") {
      const { x, y, w, h, r } = sh;
      x0 = Math.max(0, Math.floor(x)); y0 = Math.max(0, Math.floor(y)); x1 = Math.min(W, Math.ceil(x + w)); y1 = Math.min(H, Math.ceil(y + h));
      for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
        const sx = px + off(i), sy = py + off(j);
        if (sx < x || sx >= x + w || sy < y || sy >= y + h) continue;
        if (r > 0) {
          const dx = Math.max(x + r - sx, 0, sx - (x + w - r)), dy = Math.max(y + r - sy, 0, sy - (y + h - r));
          if (dx * dx + dy * dy > r * r) continue;
        }
        mask[(py * W + px) * n + j * ss + i] = 1;
      }
    } else {
      const rad = sh.width / 2, r2 = rad * rad;
      x0 = W; y0 = H; x1 = 0; y1 = 0;
      for (const p of sh.paths) for (let k = 0; k + 1 < p.length; k++) {
        const [ax, ay] = p[k]!, [bx, by] = p[k + 1]!;
        const ex = bx - ax, ey = by - ay, len2 = ex * ex + ey * ey;
        const bx0 = Math.max(0, Math.floor(Math.min(ax, bx) - rad)), bx1 = Math.min(W, Math.ceil(Math.max(ax, bx) + rad));
        const by0 = Math.max(0, Math.floor(Math.min(ay, by) - rad)), by1 = Math.min(H, Math.ceil(Math.max(ay, by) + rad));
        touch(bx0, by0, bx1, by1);
        for (let py = by0; py < by1; py++) for (let px = bx0; px < bx1; px++) for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
          const qx = px + off(i) - ax, qy = py + off(j) - ay;
          let t = len2 > 0 ? (qx * ex + qy * ey) / len2 : 0;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const dx = qx - t * ex, dy = qy - t * ey;
          if (dx * dx + dy * dy <= r2) mask[(py * W + px) * n + j * ss + i] = 1;
        }
      }
    }
    const [cr, cg, cb] = sh.color;
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
      const p = py * W + px;
      let c = 0;
      for (let k = 0; k < n; k++) c += mask[p * n + k]!;
      if (!c) continue;
      const a = c / n, m = 1 - a;
      pr[p] = cr * a + pr[p]! * m; pg[p] = cg * a + pg[p]! * m; pb[p] = cb * a + pb[p]! * m; pa[p] = a + pa[p]! * m;
    }
  }
  const out = new Uint8Array(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const a = pa[p]!;
    if (a <= 0) continue;
    out[p * 4] = Math.min(255, Math.round(pr[p]! / a));
    out[p * 4 + 1] = Math.min(255, Math.round(pg[p]! / a));
    out[p * 4 + 2] = Math.min(255, Math.round(pb[p]! / a));
    out[p * 4 + 3] = Math.round(a * 255);
  }
  return out;
}

// ---- PNG --------------------------------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(buf: Uint8Array): number {
  let a = 1, b = 0;
  for (const v of buf) {
    a = (a + v) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];

/** zlib stream: one fixed-Huffman deflate block; matches only at the given distances (previous pixel, previous row). */
export function zlibFixed(data: Uint8Array, distances: number[]): Uint8Array {
  const out: number[] = [0x78, 0x01];
  let acc = 0, nbits = 0;
  const bits = (v: number, n: number) => {
    for (let i = 0; i < n; i++) {
      acc |= ((v >>> i) & 1) << nbits;
      if (++nbits === 8) { out.push(acc); acc = 0; nbits = 0; }
    }
  };
  const huff = (code: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits((code >>> i) & 1, 1); };
  const lit = (v: number) => {
    if (v < 144) huff(0x30 + v, 8);
    else if (v < 256) huff(0x190 + v - 144, 9);
    else if (v < 280) huff(v - 256, 7);
    else huff(0xc0 + v - 280, 8);
  };
  const find = (table: number[], v: number) => { let i = table.length - 1; while (table[i]! > v) i--; return i; };
  bits(1, 1); bits(1, 2); // BFINAL, BTYPE=01
  let i = 0;
  while (i < data.length) {
    let best = 0, bestD = 0;
    for (const d of distances) {
      if (d > i || d > 32768) continue;
      let l = 0;
      const max = Math.min(258, data.length - i);
      while (l < max && data[i + l] === data[i + l - d]) l++;
      if (l > best) { best = l; bestD = d; }
    }
    if (best >= 3) {
      const li = find(LEN_BASE, best);
      lit(257 + li); bits(best - LEN_BASE[li]!, LEN_EXTRA[li]!);
      const di = find(DIST_BASE, bestD);
      huff(di, 5); bits(bestD - DIST_BASE[di]!, DIST_EXTRA[di]!);
      i += best;
    } else {
      lit(data[i]!);
      i++;
    }
  }
  lit(256);
  if (nbits) out.push(acc);
  const ad = adler32(data);
  out.push((ad >>> 24) & 0xff, (ad >>> 16) & 0xff, (ad >>> 8) & 0xff, ad & 0xff);
  return Uint8Array.from(out);
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const body = new Uint8Array(4 + data.length);
  body.set([...type].map((c) => c.charCodeAt(0)), 0);
  body.set(data, 4);
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  out.set(body, 4);
  dv.setUint32(8 + data.length, crc32(body));
  return out;
}

/** 8-bit PNG, colour type 2 (RGB) when every pixel is opaque, else 6 (RGBA). Filter 0 on every row. */
export function encodePng(w: number, h: number, rgba: Uint8Array): Uint8Array {
  let opaque = true;
  for (let p = 3; p < rgba.length; p += 4) if (rgba[p] !== 255) { opaque = false; break; }
  const bpp = opaque ? 3 : 4, stride = w * bpp + 1;
  const raw = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < bpp; c++) raw[y * stride + 1 + x * bpp + c] = rgba[(y * w + x) * 4 + c]!;
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, w); dv.setUint32(4, h);
  ihdr.set([8, opaque ? 2 : 6, 0, 0, 0], 8);
  const parts = [Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlibFixed(raw, [bpp, stride])), chunk("IEND", new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// ---- outputs ----------------------------------------------------------------------------------------------

export const ROOT = resolve(import.meta.dirname, "..", "..");
export const MANIFEST = "site/brand/SHA256SUMS";

/** Every generated file, repo-relative path -> bytes. Deterministic. */
export function generate(): Map<string, Uint8Array> {
  const enc = (s: string) => new TextEncoder().encode(s);
  const png = (s: Scene, ss: number) => encodePng(s.w, s.h, rasterise(s, ss));
  const og = ogScene();
  return new Map<string, Uint8Array>([
    ["site/brand/og.svg", enc(toSvg(og))],
    ["site/public/og.png", png(og, 4)],
    ["site/public/favicon.svg", enc(toSvg(iconScene(32)))],
    ["site/public/favicon-32.png", png(iconScene(32), 8)],
    ["site/public/apple-touch-icon.png", png(iconScene(180), 8)],
  ]);
}

export const sha256 = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
export const manifestText = (files: Map<string, Uint8Array>): string => [...files].map(([p, b]) => `${sha256(b)}  ${p}`).join("\n") + "\n";

if (resolve(process.argv[1] ?? "") === import.meta.filename) {
  const files = generate();
  const manifest = manifestText(files);
  if (process.argv.includes("--check")) {
    const bad = [...files].filter(([p, b]) => sha256(readFileSync(join(ROOT, p))) !== sha256(b)).map(([p]) => p);
    if (readFileSync(join(ROOT, MANIFEST), "utf8") !== manifest) bad.push(MANIFEST);
    if (bad.length) { console.error(`brand assets out of date: ${bad.join(", ")} (run bun scripts/brand/generate.ts)`); process.exit(1); }
    console.log("brand assets up to date");
  } else {
    for (const [p, b] of files) writeFileSync(join(ROOT, p), b);
    writeFileSync(join(ROOT, MANIFEST), manifest);
    process.stdout.write(manifest);
  }
}
