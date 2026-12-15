---
id: "FND-000009"
type: "finding"
title: "A 0xc2 SHRINCS leaf under P2TR leaves the output spendable through its secp256k1 key path"
summary: "The 0xc2 draft permits SHRINCS leaves under P2TR and cites post-quantum security as a motive, but P2TR publishes an elliptic-curve output key that a key-path spend needs only a BIP 340 signature for. An ECDLP-capable adversary spends the output without the leaf. Neither pinned text says so."
authors: [23396902]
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
    blob: "701b3eb5335dc2b1be1ab1397e676b8cb4a7bc3aa54e2603c859f1963c4a8ebb"
    lines: "23-47"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L23-L47"
  - pin: "PIN-R0-csm"
    path: "leaf-version-0xc2.mediawiki"
    blob: "701b3eb5335dc2b1be1ab1397e676b8cb4a7bc3aa54e2603c859f1963c4a8ebb"
    lines: "275-285"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L275-L285"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "16-41"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L16-L41"
links:
  - type: "about"
    target: "SPC-checksigmux-0xc2"
  - type: "about"
    target: "CON-checksigmux"
finding_type: "docs"
claim: "Under the condition that SHRINCS keys sit only in leaf version 0xc2 scripts of P2TR outputs, which the 0xc2 draft permits (L39, L43), an adversary who can solve ECDLP on secp256k1 can spend each such output through the BIP 341 key path without satisfying any leaf. The 32-byte output key is published in the scriptPubKey from the moment the output is created, a key-path spend needs only a BIP 340 signature for that key, and this holds even when the internal key is a NUMS point, because the adversary solves the output key directly. Contrary to the draft's motivation, which names post-quantum security as a reason for scheme agility (L27-31), neither the 0xc2 draft nor SHRINCS.md states that a 0xc2 leaf under P2TR gives no protection against such an adversary, or that this protection needs an output type with no key path."
targets: ["SPC-checksigmux-0xc2", "CON-checksigmux"]
claimed_severity: "medium"
severity_argument: "Fits the medium row: a misuse hazard the spec does not guard against. A wallet that reads the 0xc2 draft (applicability names P2TR first; motivation names post-quantum security) can deploy SHRINCS in P2TR leaves and believe the funds are quantum-safe, while every such output stays spendable by key-path forgery. Not high: SHRINCS itself is not broken, the hazard needs an ECDLP-capable adversary, and the fix is a statement plus a recommended output type. T1 authors on autopilot may not claim high in any case."
assumptions:
  - "The adversary can compute discrete logarithms on secp256k1 (for example with a cryptographically relevant quantum computer), the threat the draft's motivation names."
  - "The P2TR output is created under BIP 341 as deployed: the scriptPubKey carries the 32-byte output key, and key-path spending is enabled for every P2TR output."
  - "No later soft fork disables P2TR key-path spending; the pinned texts do not assume or reference one."
evidence: "Reading only; nothing was executed. leaf-version-0xc2.mediawiki at PIN-R0-csm (blob 701b3eb5…, recomputed locally): L25-31 motivate scheme agility with ECDLP hardness and name post-quantum security; L39 says enforcing 0xc2 under P2TR is a soft fork and that future output types such as P2MR may enforce it; L43 applies the rules to any SegWit output that supports tapscript, including P2TR; Security Considerations (L275-279) covers only per-scheme security; Backward Compatibility (L281-285) says nothing about key paths. A search of the file for key path, internal key and NUMS finds nothing. SHRINCS.md at PIN-R0-bip names no output type: searches for P2TR, P2MR, key path, taproot and tapscript find only an unrelated footnote (L3306). BIP 341 (public, unpinned): the output key Q is the tweaked internal key, the scriptPubKey is OP_1 followed by Q's 32-byte x coordinate, and a witness with a single element is a key-path spend checked as a BIP 340 signature for Q. With NUMS internal key P, Q = P + tG with public t, so the discrete log of Q is unknown to everyone classically but computable by an ECDLP-capable adversary from Q alone."
finder_confidence: 0.8
prior_art: "Checked the CON-prior-art nodes, FND-000004 to FND-000006 and the earlier coverage notes in this repository: none covers key paths. `pqc-workgroup/CHECKSIGMUX` issues 1-27: none raises key-path exposure. `SHRINCS/shrincs-bip` issue search for key path, P2TR and P2MR: issue 32 mentions P2TR key-path spends only as a cost baseline; issues 76, 132 and 148 do not raise the exposure. The general fact that P2TR key paths are exposed to ECDLP-capable adversaries is public and motivates BIP 360 (P2MR, an output type without a key path); this finding is that the pinned texts permit P2TR as a SHRINCS carrier and cite post-quantum motivation without saying so. The project's SPC-checksigmux-0xc2 node lists the question as in launch scope."
task: "TASK-000053"
lease: "LSE-000018"
---

# A 0xc2 SHRINCS leaf under P2TR leaves the output spendable through its secp256k1 key path

## Claim

If SHRINCS keys sit only in leaf version 0xc2 scripts of a P2TR output, an adversary who can solve the elliptic-curve
discrete logarithm problem (ECDLP) on secp256k1 spends the output through the key path and never touches the SHRINCS
leaf. The 0xc2 draft permits this deployment and gives post-quantum security as a motive, but neither it nor
`SHRINCS.md` says that the deployment gives no protection against that adversary.

## Why it matters

- **The key is public from day one.** Every P2TR output publishes its 32-byte output key in the scriptPubKey when it
  is created, not when it is spent. An ECDLP-capable adversary therefore has unlimited time per output, and it is
  not limited to outputs being spent.
- **A NUMS internal key does not help.** BIP 341 suggests a NUMS internal key for outputs meant to be spent only by
  script. The output key is still a curve point with a public tweak, and the adversary solves it directly.
- **The motive points the other way.** The draft motivates scheme agility with ECDLP hardness and names
  post-quantum security as a reason (L25-31). Its applicability text names P2TR as a carrier (L39, L43). A wallet
  reading both can deploy SHRINCS in P2TR leaves and believe the coins are quantum-safe.
- **The draft already names the alternative.** It mentions P2MR as a future tapscript output type (L39), but does
  not say why the choice of output type matters for this threat.

## Suggested resolution

- In the 0xc2 draft's Security Considerations, state that under P2TR any 0xc2 leaf, including a post-quantum one,
  can be bypassed through the key path by an ECDLP-capable adversary, even with a NUMS internal key. Say that
  protection against that adversary needs an output type with no key path, or a separate rule that disables P2TR
  key-path spending.
- In `SHRINCS.md`, where it motivates post-quantum use, add a pointer to that statement, so that SHRINCS users do not
  infer quantum safety from the scheme alone.

## Not claimed

- No flaw in SHRINCS, in the 0xc2 sigop rules, or in BIP 340 against classical adversaries.
- No claim that a 0xc2 leaf under P2TR is useless. It still works as a script path, and it would protect the output
  if key-path spending were later disabled by a separate soft fork.
- No claim about when an ECDLP-capable adversary will exist.
