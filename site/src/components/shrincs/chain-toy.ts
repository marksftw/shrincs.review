// The small one-time key drawn by FigChainSteps.astro and FigReuse.astro: the specification's own example of four
// hash chains of length four signing an 8-bit message ("WOTS Schemes" > "Informal Description" and its figure,
// bip-XXXX.md lines 1262-1276 at 7bfbd444). Both figures import the digits from here, so they cannot drift apart;
// each figure checks in its own frontmatter the properties its drawing relies on, and site/test/chain-toy.test.ts
// checks the counting.
// A "digit set" is one digit per chain: the row of that chain whose value a signature on that message reveals.
// Row 0 holds the secret values, row TOP the public key. These are toy numbers, not SHRINCS parameters.

/** Highest row: chains of length four run from row 0 (secret) to row 3 (public). */
export const TOP = 3;
/** Chain numbers, left to right (0-based; the drawings say "chain 1" to "chain 4"). */
export const CHAINS = [0, 1, 2, 3] as const;
/** Rows as drawn, top to bottom. */
export const ROWS_DOWN = [3, 2, 1, 0] as const;

/** The message in the specification's figure. */
export const FIRST: readonly number[] = [3, 1, 0, 2];
/** FigChainSteps, step 7: the same digits with one of them raised by one. This page's own example. */
export const HIGHER: readonly number[] = [3, 2, 0, 2];
/** FigReuse: a second message signed with the same key. This page's own example . */
export const SECOND: readonly number[] = [0, 3, 3, 0];
/** FigReuse: a message nobody signed, assembled from the two signatures. This page's own example . */
export const THIRD: readonly number[] = [1, 2, 2, 1];

export const sum = (digits: readonly number[]): number => digits.reduce((s, d) => s + d, 0);
export const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((d, c) => d === b[c]);

/** Each digit as the two message bits it stands for, leading bits first, as `base_2b` reads them (lines 590-628). */
export const bitPairs = (digits: readonly number[]): string[] => digits.map((d) => d.toString(2).padStart(2, "0"));

/** Hash steps from the revealed row up to the public key, per chain: what a verifier computes. */
export const hashesToTop = (digits: readonly number[]): number[] => digits.map((d) => TOP - d);

/** The lowest row revealed in each chain by a set of signatures. Anyone can hash upward from there. */
export function lowest(signed: readonly (readonly number[])[]): number[] {
  if (signed.length === 0) throw new Error("chain-toy: lowest() needs at least one signature");
  return CHAINS.map((c) => Math.min(...signed.map((digits) => digits[c]!)));
}

/** Can the signature values for `target` be computed, by hashing only, from the values the `signed` signatures reveal? */
export function reachable(target: readonly number[], signed: readonly (readonly number[])[]): boolean {
  const low = lowest(signed);
  return target.every((d, c) => d >= low[c]!);
}

/** Every digit set (one digit from 0 to TOP per chain) whose digits add up to `total`. */
export function digitSets(total: number): number[][] {
  const out: number[][] = [];
  const walk = (prefix: number[]) => {
    if (prefix.length === CHAINS.length) { if (sum(prefix) === total) out.push(prefix); return; }
    for (let d = 0; d <= TOP; d++) walk([...prefix, d]);
  };
  walk([]);
  return out;
}

/** Digit sets with the same total as the signed ones, not signed themselves, that the signed ones let anyone compute. */
export function forgeable(signed: readonly (readonly number[])[]): number[][] {
  const total = sum(signed[0]!);
  if (signed.some((digits) => sum(digits) !== total)) throw new Error("chain-toy: signed digit sets must share one total");
  return digitSets(total).filter((digits) => !signed.some((s) => same(s, digits)) && reachable(digits, signed));
}
