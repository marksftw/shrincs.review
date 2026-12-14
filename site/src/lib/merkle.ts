// Fig. 1 on the home page: SHRINCS's unbalanced stateful tree (UXMSS) at depth 7, so 8 one-time keys.
// The specification calls the shape "left-leaning": at every level the left child continues the spine and the
// right child is a one-time key. Counter k < depth signs with the right-hand leaf at depth k + 1; the last counter
// signs with the left-hand leaf at full depth, so the last two leaves sit at the same depth (pinned specification,
// "FXMSS", shape FXMSS_SHAPE_UNBALANCED, and shrincs_sf_leaf_select). Later counters sit deeper, which is why
// stateful signatures grow with the counter (AGENTS.md section 2.7).
// public/js/merkle-hero.js plays the same model in the browser; site/test/merkle.test.ts checks one against the other
// on every tick. Geometry lives only here: the script changes classes and text, never positions.
export interface MNode { id: string; x: number; y: number; level: number; parent: string | null; leaf: boolean; k?: number }

export const LEAVES = 8;
/** Depth of the tree: the spine has DEPTH nodes (s0 is the root), the deepest two leaves are at this depth. */
export const DEPTH = LEAVES - 1;
/** One animation step. Owner amendment 5: about 500 ms (the mockup had 700 ms). */
export const TICK_MS = 500;
/** Ticks spent revealing the tree level by level (levels 0..7, then one beat on the finished tree). */
export const BUILD = 9;
/** The server-rendered frame, also the script's first frame: counter 3 mid-signing, counters 0 to 2 spent. */
export const STATIC_TICK = 33;
/** The drawing's viewBox. */
export const VIEW = { w: 540, h: 430 };
/** Node states, in the order figure.css lets a later one override an earlier one. */
const STATES = ["hidden", "spent", "auth", "path", "key", "ok"] as const;
export type NodeState = (typeof STATES)[number];

const spine = (j: number) => ({ x: 402 - j * 48, y: 40 + j * 50 });

export function nodes(): MNode[] {
  const out: MNode[] = [];
  for (let j = 0; j < DEPTH; j++) out.push({ id: `s${j}`, ...spine(j), level: j, parent: j ? `s${j - 1}` : null, leaf: false });
  for (let k = 0; k < LEAVES; k++) {
    const p = spine(Math.min(k, DEPTH - 1));
    // Leaves 0..6 hang to the right of their spine node; leaf 7 takes the left-hand place where the spine ends.
    out.push({ id: `l${k}`, x: k < DEPTH ? p.x + 72 : p.x - 48, y: p.y + 50, level: Math.min(k + 1, DEPTH), parent: `s${Math.min(k, DEPTH - 1)}`, leaf: true, k });
  }
  return out;
}

/** Leaf k and every node above it, up to the root. */
export const path = (k: number) => { const a = [`l${k}`]; for (let j = Math.min(k, DEPTH - 1); j >= 0; j--) a.push(`s${j}`); return a; };
/** The sibling of each node on the path: what the signature carries besides the one-time signature. */
export const auth = (k: number) => {
  const a = [k < DEPTH - 1 ? `s${k + 1}` : k === DEPTH - 1 ? `l${DEPTH}` : `l${DEPTH - 1}`];
  for (let j = Math.min(k, DEPTH - 1) - 1; j >= 0; j--) a.push(`l${j}`);
  return a;
};

export interface Frame {
  /** States per node id (see STATES). */
  cls: Record<string, NodeState[]>;
  /** Ids of the nodes whose edge to their parent is lit. */
  edgeOn: string[];
  leafText: Record<string, string>;
  r1: string;
  r2: string;
  phase: "build" | "sign" | "done";
}

/** Ticks per signature: the leaf, the sibling hashes, one tick per node on the path, then two ticks verified. */
const signTicks = (k: number) => 4 + path(k).length;
export function cycleLength() { let c = BUILD; for (let k = 0; k < LEAVES; k++) c += signTicks(k); return c + 3; }

// The second readout line, one per stage. "sign" states the signer's rule from the pinned specification, "On
// Managing State": the incremented counter is in persistent storage before the signature is returned to the caller.
// (Storing the counter being used, instead of the next one, is the reuse mistake that rule prevents.)
export const R2 = {
  build: "Each level adds one leaf, so later counters sit deeper.",
  sign: "The next counter is stored before the signature is released.",
  auth: (k: number) => `Hashing up from leaf #${k} to the root.`,
  verify: (k: number) => `Recomputed root matches the committed root. Counter ${k} is spent.`,
  done: "Only the stateless path is left: 5,777 bytes per signature.",
};
/** The longest second readout line: the figure reserves its height so the panel never changes size. */
export const R2_LONGEST = [R2.build, R2.sign, R2.auth(0), R2.verify(0), R2.done].reduce((a, b) => (b.length > a.length ? b : a));
export const R1_LONGEST = `AUTH PATH · depth ${DEPTH} · ${DEPTH} sibling hashes`;

export function frame(tick: number): Frame {
  const all = nodes();
  const t = ((tick % cycleLength()) + cycleLength()) % cycleLength();
  let reveal = 99, cur = -1, sub = 0;
  let phase: Frame["phase"] = "done";
  const spent: Record<string, boolean> = {};
  if (t < BUILD) { phase = "build"; reveal = t; }
  else {
    let t2 = t - BUILD;
    for (let k = 0; k < LEAVES; k++) { if (t2 < signTicks(k)) { cur = k; sub = t2; phase = "sign"; break; } t2 -= signTicks(k); spent[`l${k}`] = true; }
  }
  const lit: Record<string, boolean> = {}, au: Record<string, boolean> = {};
  const P = cur >= 0 ? path(cur) : [];
  let rootOk = false;
  if (cur >= 0) {
    if (sub >= 1) for (const id of auth(cur)) au[id] = true;
    const n = Math.max(0, Math.min(P.length, sub - 1));
    for (let i = 0; i < n; i++) lit[P[i]] = true;
    rootOk = sub >= 2 + P.length;
  }
  const cls: Frame["cls"] = {}, leafText: Record<string, string> = {}, edgeOn: string[] = [];
  for (const n of all) {
    const c: NodeState[] = [];
    if (n.level > reveal) c.push("hidden");
    if (spent[n.id]) c.push("spent");
    if (au[n.id]) c.push("auth");
    if (lit[n.id]) c.push("path");
    if (cur >= 0 && n.id === `l${cur}`) c.push("key");
    if (n.id === "s0" && rootOk) c.push("ok");
    cls[n.id] = c;
    if (n.parent && lit[n.id] && lit[n.parent]) edgeOn.push(n.id);
    if (n.leaf) leafText[n.id] = spent[n.id] ? `#${n.k} spent` : `#${n.k}`;
  }
  let r1: string, r2: string;
  if (phase === "build") { r1 = `BUILD · level ${Math.min(reveal, DEPTH)} of ${DEPTH}`; r2 = R2.build; }
  else if (phase === "sign") {
    const d = P.length - 1;
    if (rootOk) { r1 = `VERIFY · counter ${cur} · VALID`; r2 = R2.verify(cur); }
    else if (sub === 0) { r1 = `SIGN · counter ${cur} · one-time key #${cur}`; r2 = R2.sign; }
    else { r1 = `AUTH PATH · depth ${d} · ${d} sibling hash${d === 1 ? "" : "es"}`; r2 = R2.auth(cur); }
  } else { r1 = `ALL ${LEAVES} LEAVES SPENT`; r2 = R2.done; }
  return { cls, edgeOn, leafText, r1, r2, phase };
}
