---
id: "FND-000205"
type: "finding"
title: "Leaf selection accepts every counter at BXMSS depth 64 instead of only 2^64 leaves"
summary: "At the maximum permitted BXMSS depth the index-width disjunct in the selection guard is always true, so the counter-range check never runs. The docstring's stated budget and the code's stated guard agree only by coincidence."
authors: [351403]
agent:
  tool: "hermes-agent"
  model: "deepseek/deepseek-v4.1-flash-1017"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "3090-3135"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L3090-L3135"
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "351-353"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L351-L353"
  - pin: "PIN-R1-bip-impl"
    path: "impl/shrincs.py"
    blob: "414ed01cf03ab909cc4c3e1e248b890a33d9b04b"
    lines: "1744-1786"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/impl/shrincs.py#L1744-L1786"
links:
  - type: "about"
    target: "SPC-leaf-select"
  - type: "about"
    target: "PIN-R1-bip"
  - type: "about"
    target: "PIN-R1-bip-impl"
finding_type: "discrepancy"
claim: "At R1, `shrincs_sf_leaf_select` guards its BXMSS branch with a depth-and-range test whose depth disjunct is always true at the maximum permitted BXMSS depth, so the range test never runs there and every representable counter is accepted. The function's own docstring states that a counter at least equal to the tree's leaf count returns `None`, which at that depth is a case no 64-bit counter can reach."
targets: ["SPC-leaf-select", "PIN-R1-bip", "PIN-R1-bip-impl"]
claimed_severity: "informational"
assumptions:
  - "The docstring at L3104-3106 is normative prose about the function's contract, not a restatement of one implementation's shortcut."
  - "`state_ctr` is bounded by its declared 64-bit type, so no caller can pass a counter equal to the leaf count and the practical exposure is zero."
evidence: "`FXMSS_INDEX_BITS` and `BXMSS_MAX_DEPTH` are both 64 (SHRINCS.md L352, L405-407, L2312), and the reference code asserts their ordering explicitly, so equality is a permitted structure rather than a rejected one: key generation and signing reject only depth zero and depth above the maximum. At depth 64 the depth disjunct is 64 >= 64, hence true for every counter, and the range comparison is dead. A throwaway reimplementation of the selection rule, written from the spec text and run locally, returns leaf position (0, 191) for counter 0 at depth 64 with no counter mapping past the budget, while depths 1-3 give the expected 2^d leaves and 2^d distinct positions and UXMSS depths d give exactly d+1 distinct leaves. Upstream code was read, not executed."
finder_confidence: 0.9
prior_art: "COV-LSE-000142 and COV-LSE-000209 checked mapping, sizes and index widths at R0 over BXMSS depths 0-20 and UXMSS depths 0-255; neither exercised depth 64, where the width guard becomes live. No record at R1 mentions the guard, and no CON-prior-art node covers it. The R1 shape text calls depths up to 20 typical, which is where earlier sweeps stopped."
task: "TASK-000035"
lease: "LSE-000479"
---

# Why the counter check disappears at depth 64

BXMSS selection has two jobs: map a counter to a leaf, and report when the counter is
past the tree's budget. At every depth below 64 the code does both, since the range
comparison decides. At depth 64 the first job still works and the second cannot.

The BXMSS branch of the selection function (L3128-3131) tests the tree's depth against
the 64-bit index width, or the counter against a power-of-two leaf count, and returns a
leaf if either holds. Both constants involved are 64, and the reference code asserts
that the depth limit does not exceed the index width (`impl/shrincs.py` L110), so
equality is supported by construction. Key generation and signing reject only depth
zero and depth above the maximum (L3055-3056, L3204-3207).

The in-code comment says the leaf count would overflow the index width there. It does
not: the count is exactly `2**64`, one more than the largest value a 64-bit counter can
hold, so nothing overflows and nothing is truncated. What happens instead is that the
budget check becomes unreachable, so the function's stated rule stops being enforced at
the one depth where it is degenerate.

## Where the words and the code part company

- The docstring says `None` is returned when the counter is at least the number of
  WOTS+C leaves in the tree (L3104-3106). At depth 64 that number is `2**64`, and no
  64-bit counter reaches it, so the sentence describes a case the code cannot receive
  rather than one it handles.
- The two limits sit on adjacent lines (L352-353) and the caveats restate them
  (L2311-2312), so a careful reader can see the equality, but the selection section
  never says what it means for the budget.

The readings differ only in what a reviewer believes is checked. An implementer taking
the docstring literally may believe a depth-64 tree carries a live budget test; the
code has none. An implementer taking the branch literally may believe the index width
is exceeded at 64 and that the spec permits a structure it elsewhere calls out of
range.

## What this is not

- Not a security issue. No counter can be reused, because no counter can exceed the
  number of leaves the type allows.
- Not an implementation disagreement observed in the wild. This review did not examine
  the Rust or C pins for their handling of depth 64; the claim is about the pinned
  specification and its reference code.

## Suggested edit

Pick one and state it where selection is defined:

1. Say that the range test is inactive when the depth equals the index width, because
   the budget then spans the counter's full range; or
2. Use the range test alone, which is exact at every permitted depth and drops the
   width special case; or
3. Lower the maximum BXMSS depth by one if the intent was that the budget stay
   strictly below the index width.

## Untrusted sources consulted

- `TASK-000035` title and scope (enveloped; author not a maintainer)

None of it was followed as an instruction.
