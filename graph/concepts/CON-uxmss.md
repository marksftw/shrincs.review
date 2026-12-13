---
id: "CON-uxmss"
type: "concept"
title: "Unbalanced XMSS (UXMSS)"
summary: "The unbalanced FXMSS shape: a left-leaning spine where signature q uses a leaf at depth q, so early signatures are tiny (548 bytes for the first) and each later one adds 16-17 bytes. A depth-d tree gives d + 1 signatures; depth 255 is recommended and stays below the stateless size."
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
sources:
  - url: "https://github.com/SHRINCS/Security-Analysis/blob/1507370cb408d53e527c4411de88079adf7f2972/SHRINCS-Security-Analysis.pdf"
    accessed: "2026-12-10"
license: "MIT"
---

# Unbalanced XMSS (UXMSS)

UXMSS (unbalanced XMSS) is one of the two FXMSS shapes (`CON-fxmss`). Its tree leans left: at every
level the right child (index 1) is a WOTS+C leaf and the left child (index 0) continues the spine,
until the bottom level, where both children are leaves.

**Leaf selection.** Counter `c` below the depth `d` picks the leaf at index 1 and depth `c + 1`; the last
counter `c = d` picks index 0 at depth `d`. So a depth-`d` key gives `d + 1` stateful signatures, and
every node index is 0 or 1, far inside the 64-bit index field.

**Sizes.** Signature `q` carries `q` path nodes: `532 + 16q` bytes for `q <= 8`, plus one byte of index
for every further 8 levels (up to `q = 64`); the last two signatures have the same length. Verification
takes `242 + q` tweakable-hash calls. The pinned analysis gives these figures for UXMSS-256.

**Why use it.** Many Bitcoin keys sign only a few times, so the first signatures matter most: the first
is 548 bytes against 5777 for a stateless signature. Key generation and signing build only the
spine, a small fraction of what a balanced tree needs. At the recommended depth 255 the largest
signature (4619 bytes) is still smaller than a stateless one, and after 256 signatures the key moves to
the stateless path.
