// Numbers shared by the four stateful-path figures (FigStatefulWalk, FigShapes, FigGrowth, FigStateFlow), so that
// every size on the page comes from one formula. Sources are bip-XXXX.md line numbers at 7bfbd444 (SHRINCS.md at the
// active baseline's `bip` pin has the same text):
//   a stateful signature = leaf height (1) + randomizer (16) + leaf index + FXMSS signature . `shrincs_sign`, 3233-3237
//   the leaf index takes ceildiv(min(leaf depth, 64), 8) bytes ............................. `shrincs_sign`, 3234-3235
//   FXMSS signature = 2 + 16 * (32 + leaf depth) bytes: a 2-byte counter, 32 chain values,
//   one 16-byte sibling hash per level ...................................................... `fxmss_sign`, 2404, 2436-2445
//   printed sizes: 548 (smallest), 4,619 (largest), 5,777 (stateless) ...................... "Overview", 87-88;
//                                                                                              "Stateful Constants", 432-437
//   which leaf a counter selects, for both shapes ........................................... `shrincs_sf_leaf_select`, 3123-3131
//   which node is the sibling at each level ................................................. `fxmss_sign`, 2438-2440
// Only 548, 4,619 and 5,777 are printed in the specification. Every other size these functions return is computed
// from the layout above, and the figures say so wherever they show one.

/** FXMSS_HEIGHT: the greatest leaf depth, and the root's height. "Stateful Parameters", 405. */
export const FXMSS_HEIGHT = 255;
/** FXMSS_INDEX_BITS: the leaf index field stops growing at this depth. "Stateful Parameters", 407. */
export const INDEX_BITS = 64;
/** Every tree and chain hash is 16 bytes. "Stateless Parameters", 415. */
export const HASH_BYTES = 16;
/** WOTS+C: 32 chains (404), 512 bytes of chain values (432), behind a 2-byte counter (1628). */
export const OTS_CHAINS = 32;
export const OTS_COUNTER_BYTES = 2;
export const OTS_CHAIN_BYTES = OTS_CHAINS * HASH_BYTES;
export const OTS_BYTES = OTS_COUNTER_BYTES + OTS_CHAIN_BYTES;
export const INDICATOR_BYTES = 1;
export const RANDOMIZER_BYTES = 16;
/** The three sizes the specification prints. "Overview", 87-88. */
export const SF_MIN = 548;
export const SF_MAX = 4619;
export const SL_SIZE = 5777;

/** Bytes of the leaf index field for a leaf at `depth`. */
export const indexBytes = (depth: number) => Math.ceil(Math.min(depth, INDEX_BITS) / 8);
/** Bytes before the one-time signature: indicator byte, randomizer, leaf index. */
export const headerBytes = (depth: number) => INDICATOR_BYTES + RANDOMIZER_BYTES + indexBytes(depth);
/** Bytes of sibling hashes: one 16-byte hash per level. */
export const pathBytes = (depth: number) => HASH_BYTES * depth;
/** Size in bytes of a stateful signature made with a leaf at `depth`. */
export const sfSize = (depth: number) => headerBytes(depth) + OTS_BYTES + pathBytes(depth);
/** The indicator byte of a stateful signature: the leaf's height. `shrincs_verify`, 3250-3252. */
export const indicator = (depth: number) => FXMSS_HEIGHT - depth;

export interface Leaf { /** Left-to-right index of the node within its level. */ index: number; /** Distance from the root. */ depth: number }
/** Unbalanced tree: the leaf that state counter `c` selects, or null when the tree has no leaf for it. */
export const unbalancedLeaf = (c: number, treeDepth: number): Leaf | null =>
  c === treeDepth ? { index: 0, depth: treeDepth } : c >= 0 && c < treeDepth ? { index: 1, depth: c + 1 } : null;
/** Balanced tree: the leaf that state counter `c` selects, or null. */
export const balancedLeaf = (c: number, treeDepth: number): Leaf | null =>
  c >= 0 && c < 2 ** treeDepth ? { index: c, depth: treeDepth } : null;
/** Size of the signature an unbalanced tree of `treeDepth` makes at counter `c`. */
export const unbalancedSize = (c: number, treeDepth: number) => {
  const leaf = unbalancedLeaf(c, treeDepth);
  if (!leaf) throw new Error(`figs-e-data: counter ${c} selects no leaf at depth ${treeDepth}`);
  return sfSize(leaf.depth);
};

/** A node of an unbalanced tree, named the way the figures name it. */
export type UNode = { kind: "leaf"; counter: number } | { kind: "inner"; depth: number };
/** The sibling hashes a signature at counter `c` carries, in signature order (the leaf's own level first). */
export function unbalancedSiblings(c: number, treeDepth: number): UNode[] {
  const leaf = unbalancedLeaf(c, treeDepth);
  if (!leaf) throw new Error(`figs-e-data: counter ${c} selects no leaf at depth ${treeDepth}`);
  const out: UNode[] = [];
  for (let level = 0; level < leaf.depth; level++) {
    // The specification's (leaf_index >> level) ^ 1, without JavaScript's 32-bit shift (which wraps at level 32).
    const up = Math.floor(leaf.index / 2 ** level);
    const index = up % 2 === 0 ? up + 1 : up - 1;
    const depth = leaf.depth - level;
    // In this shape a node with index 1 is the one-time key of counter depth - 1; index 0 is the spine, which ends
    // in the last leaf at the bottom.
    if (index === 1) out.push({ kind: "leaf", counter: depth - 1 });
    else if (depth === treeDepth) out.push({ kind: "leaf", counter: treeDepth });
    else out.push({ kind: "inner", depth });
  }
  return out;
}

/** 4619 -> "4,619". */
export const fmt = (n: number) => n.toLocaleString("en-US");

// The formula must give back the two sizes the specification prints, and stay under the stateless size.
if (sfSize(1) !== SF_MIN || sfSize(FXMSS_HEIGHT) !== SF_MAX || SF_MAX >= SL_SIZE || OTS_BYTES !== 514) {
  throw new Error("figs-e-data: the size formula does not reproduce the specification's printed sizes");
}
