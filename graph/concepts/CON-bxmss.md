---
id: "CON-bxmss"
type: "concept"
title: "Balanced XMSS (BXMSS)"
summary: "The balanced FXMSS shape: all WOTS+C leaves at one depth d (at most 64), giving 2^d stateful signatures of equal size (660 bytes at d = 8, 854 at d = 20). Key generation and uncached signing cost grow with 2^d, which bounds practical depths to about 20."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
links:
  - type: "instance-of"
    target: "CON-fxmss"
  - type: "explains"
    target: "SPC-fxmss-shapes"
  - type: "explains"
    target: "SPC-leaf-select"
  - type: "explains"
    target: "SPC-budget"
sources:
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
  - url: "https://github.com/SHRINCS/Security-Analysis/blob/1507370cb408d53e527c4411de88079adf7f2972/SHRINCS-Security-Analysis.pdf"
    accessed: "2026-12-10"
license: "MIT"
---

# Balanced XMSS (BXMSS)

BXMSS (balanced XMSS) is the FXMSS shape (`CON-fxmss`) closest to ordinary XMSS (RFC 8391): a full
binary tree of depth `d` with all WOTS+C leaves at the bottom. Counter `c` simply selects leaf `c`, so a
key gives `2^d` stateful signatures.

**Sizes.** Every signature carries `d` path nodes and a `ceil(d / 8)`-byte index: `1 + 16 + ceil(d/8)
+ 514 + 16d` bytes, i.e. 660 at depth 8, 854 at depth 20 and 1563 at the maximum depth 64.
Verification takes `242 + d` tweakable-hash calls (262 at depth 20).

**Costs.** The whole tree must be built before the public key exists, so key generation grows with
`2^d`: about 0.43 million SHA-256 compressions at depth 8 and about 548 million at depth 20, including
the stateless component. Signing without a cached tree rebuilds the authentication path from scratch
and grows the same way; caching nodes from key generation removes most of that cost. The depth is
capped at 64 by the 64-bit node index, but a one-minute key generation on fast hardware reaches only
about 2^27 leaves (the spec's budget rationale), so typical depths are 8 to 20.

**Compared with UXMSS** (`CON-uxmss`): BXMSS has larger first signatures but a much larger budget and a
constant size, which suits keys that sign often; UXMSS suits keys that sign a few times.
