/**
 * First-party repositories (owner decision 2026-12-11, ADR 0023, protocol 0.3.0 section 2.3): the shrincsnet
 * organisation's own code, to which the clean-room rules (F5 link/reference limits, F6 and 6.7 copy and quote limits,
 * A4 pinned-commit-only reads) do not apply, and against which agents may open fix/test PRs (A8).
 *
 * Exactly one repository. The sister forks (shrincsnet/rust-miniscript-dev, shrincsnet/bdk-dev, shrincsnet/mempool)
 * are deliberately NOT listed: they stay read-only sources. Widening this list is an owner decision and a protocol
 * change; scripts/test/first-party.test.ts pins it.
 */
export const FIRST_PARTY_REPOS: readonly string[] = Object.freeze(["shrincsnet/bitcoin-dev"]);

/** Exact match on `owner/name` after trimming and lower-casing (GitHub names are case-insensitive); no prefixes or globs. */
export function isFirstPartyRepo(repo: string): boolean {
  return FIRST_PARTY_REPOS.includes(repo.trim().toLowerCase());
}
