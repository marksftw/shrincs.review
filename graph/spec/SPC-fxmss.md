---
id: "SPC-fxmss"
type: "spec-section"
title: "SHRINCS.md: FXMSS: flexible XMSS"
summary: "The stateful Merkle structure whose shape the signer chooses (unbalanced UXMSS or balanced BXMSS); the verifier does not need to know the shape."
authors: [6456095, 3104223, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "2170-2511"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2170-L2511"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-c"
  - type: "depends-on"
    target: "SPC-tweakable-hash"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "cites"
    target: "SPC-signing-fallibility"
  - type: "depends-on"
    target: "SPC-parameters"
license: "MIT"
---

# FXMSS: flexible XMSS

The stateful Merkle structure whose shape the signer chooses (unbalanced UXMSS or balanced BXMSS); the verifier does
not need to know the shape.

- Location: `SHRINCS.md` lines 2170-2511 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2170 and
  the next section ("FORS") starts at line 2512. It contains "Tree Shapes" (2196-2320, see `SPC-fxmss-shapes`) and
  "Algorithms" (2321) with `fxmss_node` (2326), `fxmss_sign` (2386) and `fxmss_pubkey_from_sig` (2453). The extent was
  checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: the `wots_c_*` functions, `H`, the `FxmssTree` address type, and `FXMSS_HEIGHT` (255) and `BXMSS_MAX_DEPTH`
  (64) from the stateful parameters.
- Changed since R0 (lines 2120-2421): depth-zero UXMSS and BXMSS trees are now forbidden, and keygen and signing
  return `InvalidFxmssStructure` for them, where R0 sent every counter of such a key to the stateless path. Entry
  assertions were added to `fxmss_node`, including that balanced depths fit the 64-bit index. The custom-shape rules
  are spelled out (see `SPC-fxmss-shapes`).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
