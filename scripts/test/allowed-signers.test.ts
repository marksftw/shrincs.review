// Issue 397: ssh-keygen reads `valid-after="YYYYMMDD"` (no zone suffix) in the reader's LOCAL time. With 20261211 the
// tags made early on 2026-12-11 UTC failed `git tag -v` ("No principal matched") for every reader west of UTC.
// The date must therefore lie before the first custodial tag in every time zone, UTC-12 included.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..", "..");
// Tagger date of protocol-v0.3.0, the first tag signed with the custodial key (`git for-each-ref refs/tags/protocol-v0.3.0`).
const FIRST_CUSTODIAL_TAG = Date.parse("2026-12-11T02:52:36Z");
const WESTMOST_OFFSET_HOURS = 12; // UTC-12: local midnight is 12:00 UTC the same day.

describe("protocol/allowed_signers (ADR 0028, issue 397)", () => {
  const lines = readFileSync(join(root, "protocol/allowed_signers"), "utf8").split("\n").filter((l) => l && !l.startsWith("#"));

  it("has one key line, for the git namespace", () => {
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^tags@shrincs\.review namespaces="git",valid-after="\d{8}" ssh-ed25519 \S+/);
  });

  it("valid-after is a plain date (works on every OpenSSH version) that precedes the first tag in every time zone", () => {
    const m = /valid-after="(\d{4})(\d{2})(\d{2})"/.exec(lines[0]!)!;
    const localMidnightAtWestmost = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) + WESTMOST_OFFSET_HOURS * 3600_000;
    expect(localMidnightAtWestmost).toBeLessThanOrEqual(FIRST_CUSTODIAL_TAG);
    // The old value fails this check: 2026-12-11 00:00 at UTC-12 is 12:00 UTC, after the 02:52 UTC tag.
    expect(Date.UTC(2026, 11, 11) + WESTMOST_OFFSET_HOURS * 3600_000).toBeGreaterThan(FIRST_CUSTODIAL_TAG);
  });
});
