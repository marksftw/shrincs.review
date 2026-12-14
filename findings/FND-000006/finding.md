---
id: "FND-000006"
type: "finding"
title: "0xc2 lets a scheme set any positive sigops cost, so repeated SHRINCS checks of one signature have no work bound"
summary: "The 0xc2 draft only requires a scheme's sigops cost to be positive and pure. At R0 no SHRINCS cost is set. With the spec's own figures, a cost under about 1,100 lets one stateless signature be re-checked for more than today's ~2.5 compressions per witness unit; a cost of 2 or less gives ~1,396."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
license: "MIT"
baseline: "R0"
pins:
  - pin: "PIN-R0-csm"
    path: "leaf-version-0xc2.mediawiki"
    lines: "170-189"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L170-L189"
  - pin: "PIN-R0-csm"
    path: "leaf-version-0xc2.mediawiki"
    lines: "150-160"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L150-L160"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "106-121"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L106-L121"
links:
  - type: "about"
    target: "SPC-checksigmux-0xc2"
finding_type: "sec"
claim: "Under the condition that SHRINCS is assigned a 0xc2 flag with a per-verification sigops cost below about 1,100 units (stateless) or 201 units (stateful), a script that duplicates one valid SHRINCS signature and public key and repeats OP_CHECKSIGVERIFY forces more SHA-256 work per witness unit than leaf version 0xc0 allows (about 2.5 compression-equivalents per budget unit by the spec's BIP 340 benchmark); with a cost of 2 or less the budget never runs out and the work reaches about 1,396 compressions per witness byte. The 0xc2 draft requires only that a scheme's cost be strictly positive and a pure function, and at R0 no SHRINCS cost is defined, so nothing in the pinned texts prevents this, contrary to the draft's aim of keeping validation DoS bounds."
targets: ["SPC-checksigmux-0xc2", "CON-checksigmux"]
claimed_severity: "medium"
severity_argument: "Fits the medium row as a misuse hazard the spec does not guard against: the 0xc2 requirements admit scheme costs that break the per-weight validation-work bound, and SHRINCS's worst-case verify (2,792 compressions) is large enough for this to matter. Not high: no core property (unforgeability, key secrecy) fails, and the risk is closed if the SHRINCS scheme BIP sets a cost of at least about 1,100 (or one unit per signature byte), which this finding asks to be made a requirement."
assumptions:
  - "The witness is valid (the attacker controls the key and signs once); repeated checks of the same (signature, key, message) are each verified, i.e. the node has no in-script verification cache. The 0xc2 draft proposes hash caching for hashing opcodes but says nothing about caching signature verifications."
  - "The BIP 340 benchmark in SHRINCS.md (127 compression-equivalents per verify) is taken as the measure of today's per-unit work; a different benchmark moves the threshold but not the conclusion."
  - "Mutation opcodes stay disabled, as the draft assumes; the attack needs none."
evidence: "Reading and arithmetic only; nothing executed. 0xc2 draft L170-189: budget is 50 plus the witness size, debited after verification by a scheme-supplied strictly positive cost justified by scheme BIPs; L150-160: the only constraints on the cost are that it be positive, also positive for invalid signatures, and a pure function of signature, key and message. L191-237 (rationale) analyses duplication and hashing of large elements but not repeated sigops on a duplicated signature. SHRINCS.md L106-121: worst-case verify 2,792 (stateless) and 509 (stateful) compressions, and the BIP 340 benchmark of 127 compression-equivalents. Thresholds and per-cost figures are worked in evidence/cost-arithmetic.txt."
finder_confidence: 0.7
prior_art: "Checked the CON-prior-art nodes, FND-000004 and FND-000005 (ctx, not cost), and the 0xc2 draft's own rationale, which already notes the one-verification overshoot (50 + len(witness) + S) but not the repeated-check case. Searched `pqc-workgroup/CHECKSIGMUX` issues for ctx and context on 2026-12-10 (none); no SHRINCS scheme BIP exists at R0."
task: "TASK-000051"
lease: "LSE-000012"
---

# 0xc2 lets a scheme set any positive sigops cost, so repeated SHRINCS checks of one signature have no work bound

## Claim

In leaf version 0xc2 each input gets a sigops budget of 50 plus its witness size, and every
signature check on a defined scheme is debited by a cost that the scheme's own BIP chooses. The
0xc2 draft requires only that this cost be a strictly positive pure function and leaves its
justification to the scheme BIP. No SHRINCS flag or cost exists at R0.

A spender who controls a SHRINCS key can put one valid signature and the key on the stack and repeat
`OP_2DUP OP_CHECKSIGVERIFY`. Each repetition adds 2 bytes of script (2 budget units) and forces a
full verification. SHRINCS's worst-case verification is 2,792 SHA-256 compressions for a stateless
signature, and the signer controls which case occurs without changing the signature size.

- If the SHRINCS cost is 2 or less, the budget never runs out and the work is about 1,396
  compressions per witness byte, roughly 550 times today's bound.
- If the cost is 50 (the BIP 340 cost), the work is about 57 compressions per witness unit.
- The cost must be at least about 1,100 (stateless) or 201 (stateful) to stay within the 0xc0 bound
  of about 2.5 compression-equivalents per budget unit. One unit per signature byte also suffices.

Full working in `evidence/cost-arithmetic.txt`.

## Why it matters

Block validation time is bounded per unit of weight only if every sigop pays roughly for its work.
The 0xc2 design moves that responsibility to scheme BIPs without stating the bound they must meet,
and SHRINCS is the scheme where the gap between a "Schnorr-like" cost and the real work is largest.

## Suggested resolution

- In the 0xc2 "Digital Signature Scheme BIP Requirements", require the cost to bound worst-case
  verification work per budget unit at or below the 0xc0 level, and say how that is measured.
- In the SHRINCS scheme BIP, charge at least one unit per signature byte, or a constant of at least
  about 1,100 for stateless and 201 for stateful signatures, charged on the worst case the signer
  could have chosen (the stateless cost varies by signer choice).
- Optionally, recommend or require a verification cache for repeated identical checks within one
  script, as the draft already does for hashing opcodes.

## Not claimed

No forgery or theft. The 0xc2 draft is a draft and SHRINCS has no flag yet; the finding is that the
pinned requirements do not stop a cost that would weaken validation DoS bounds.
