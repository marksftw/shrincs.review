---
id: "FND-000020"
type: "finding"
title: "SHRINCS stateful signatures are message-bound only to about 2^67 against a malicious signer, and no pinned analysis states a BUFF property"
summary: "The stateful path signs a 128-bit WOTS+C index vector, so a malicious signer finds two messages one stateful signature verifies for with about 2^67.5 hash calls (stateless: about 2^87.5), far below BIP 340's ~2^128. None of the four pinned analysis documents states any BUFF property."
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
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "1169-1182"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L1169-L1182"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "988-989"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L988-L989"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "1617-1629"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L1617-L1629"
  - pin: "PIN-R0-sa"
    path: "SHRINCS-Security-Analysis.pdf"
links:
  - type: "about"
    target: "CON-buff-security"
  - type: "about"
    target: "SPC-shrincs-composite"
finding_type: "sec"
claim: "Under the condition that the signer generates or controls the key (the malicious-key setting of the BUFF message-bound-signature property), a signer who fixes the key, a stateful leaf, the randomizer R and the grinding counter can find two different messages whose WOTS+C index vectors coincide with about 2^67.5 SHA-256 evaluations by parallel collision search, because the vector is derived from 128 bits of the 16-byte H_grind output (32 chains of 4 bits, constant sum 240); one stateful signature then verifies for both messages. The stateless path binds 175 digest bits (about 2^87.5). BIP 340 binds messages to about 2^128. None of the four pinned analysis documents (PIN-R0-sa) states or bounds any BUFF property (exclusive ownership, message-bound signatures, non-resignability), so nothing in the pinned texts tells Bitcoin users that SHRINCS gives weaker message binding than the Schnorr signatures it would sit beside."
targets: ["SPC-shrincs-composite", "SPC-shrincs-keys", "CON-buff-security", "PIN-R0-sa"]
claimed_severity: "medium"
severity_argument: "Fits the medium row: a measurable loss of security margin (message binding against a malicious signer at about 2^67.5 classically, versus about 2^128 for BIP 340) and a property the texts neither claim nor warn about. In launch scope under pq-reduction-buff (range medium to high). Not high: unforgeability under honestly generated keys is unaffected, the attacker must be the signer, and 2^67.5 is costly though within reach of a well-funded party; protocols that rely on one signature committing a malicious signer to one message (signed commitments, attestations, dispute evidence) are the ones affected."
assumptions:
  - "The BUFF setting: the adversary is or controls the signer. Honest-key unforgeability is not in question."
  - "Parallel collision search (van Oorschot-Wiener) with negligible memory; costs are counted in H_grind evaluations, each a few SHA-256 compressions."
  - "The constant-sum probability 2^-6.04 is computed exactly for 32 digits base 16 summing to 240; the quantum figures are rough cube-root estimates and are not relied on for severity."
evidence: "Reading and arithmetic only; nothing executed. SHRINCS.md at R0: H_msg_sf (L1169-1182) produces a 32-byte digest; H_grind truncates its output to 16 bytes (L988-989); wots_c_map_digest takes 32 four-bit digits from it and accepts only sum 240 (L1617-1629, constants L387-388, L417); stateless parameters k = 10, a = 13, tree index 36 bits, leaf 9 bits (L401-404, L440). PIN-R0-sa: SHRINCS-Security-Analysis.pdf, ITSR-Classical.pdf, Undetectability.pdf and Reprogramming-Techniques.pdf, fetched at commit 1507370c and checked against the pinned SHA-256 values; a full-text search finds no mention of BUFF, exclusive ownership, message-bound signatures or non-resignability. Working in evidence/mbs-arithmetic.txt."
finder_confidence: 0.7
prior_art: "CON-buff-security describes the properties but makes no claim about SHRINCS. The task (TASK-000062) and policy/severity.yaml name 64-bit birthday BUFF bounds as launch scope, and I found no earlier finding or coverage note on them. Upstream `SHRINCS/shrincs-bip` issue 29 (security proof, open) and issue 18 (fallback hard relation) do not address BUFF. The general fact that n = 128 hash-based schemes have birthday-bounded collision-type properties is well known (Cremers et al., ePrint 2020/1525, analyse SPHINCS+); the finding is the concrete SHRINCS stateful figure and the silence of the pinned analysis."
task: "TASK-000062"
lease: "LSE-000034"
---

# SHRINCS stateful signatures are message-bound only to about 2^67 against a malicious signer

## Claim

Message-bound signatures (MBS), one of the BUFF properties, asks that even a signer who generates
the key cannot produce one signature that verifies for two different messages.

On the SHRINCS stateful path the signature depends on the message only through a 128-bit WOTS+C
index vector (32 four-bit digits taken from the 16-byte `H_grind` output, accepted only when they sum
to 240). A signer who fixes the key, one leaf, the randomizer and the grinding counter can search for
two messages with the same valid index vector. By the birthday bound this costs about 2^67.5
`H_grind` evaluations (worked in `evidence/mbs-arithmetic.txt`). The signer signs the first message
once at that leaf, and the signature also verifies for the second. No state rule is broken, because
the leaf is used once.

The stateless path binds 175 digest bits, about 2^87.5. BIP 340 binds the message through a 256-bit
challenge hash, about 2^128.

None of the four pinned analysis documents mentions BUFF, exclusive ownership, message binding or
non-resignability; they analyse unforgeability under honestly generated keys.

## Why it matters

Bitcoin protocols sometimes treat a signature as evidence that a party committed to one message:
signed attestations, commitments exchanged off-chain, or evidence in a dispute. With SHRINCS beside
or instead of BIP 340, a malicious signer can prepare a signature that later "also" signs a second
message, at a cost far below what BIP 340 allows, and nothing in the pinned texts warns about it.

## Checked and not claimed

- **Exclusive ownership.** Both paths bind every part of the public key into the signed digest or the
  root check (`pk_seed` in the tweaks and digests, `sl_root` in the bound message or digest,
  `sf_root` in the stateless bound message or the stateful root check), so producing a second public
  key for an honest signature is preimage-type work, about 2^128. Not claimed as weak.
- **Unforgeability under honest keys.** Unaffected.
- **Non-resignability.** Not analysed here; left open in the coverage note.

## Suggested resolution

- State the BUFF properties SHRINCS has, with their bounds, in `SHRINCS.md` (security section) and in
  the analysis, including MBS at about 2^67.5 (stateful) and 2^87.5 (stateless) classically.
- If Bitcoin use needs MBS near the 128-bit level, the WOTS+C signature would have to commit to more
  than 128 digest bits (more chains, at a cost in size), or the texts should recommend that protocols
  needing message binding not rely on a SHRINCS signature alone (for example, also require a BIP 340
  signature or a hash commitment to the message).

## Not claimed

No forgery by a third party, and no break of the state rules.
