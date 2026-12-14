---
id: "CON-fxmss"
type: "concept"
title: "Flexible XMSS (FXMSS)"
summary: "Flexible XMSS, the SHRINCS stateful path: one Merkle tree of WOTS+C keys with root height 255 whose leaves may sit at any depth. The signer fixes a shape and depth at key generation (UXMSS or BXMSS); the verifier needs only the leaf position and path, so it is shape-agnostic."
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
  - type: "depends-on"
    target: "CON-merkle-tree"
  - type: "explains"
    target: "SPC-fxmss"
  - type: "explains"
    target: "SPC-why-flexible-xmss"
  - type: "explains"
    target: "SPC-fxmss-shapes"
  - type: "instance-of"
    target: "CON-stateful-hbs"
  - type: "depends-on"
    target: "CON-wots-c"
  - type: "depends-on"
    target: "CON-state-counter"
sources:
  - url: "https://eprint.iacr.org/2011/484"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
license: "MIT"
---

# Flexible XMSS (FXMSS)

Ordinary XMSS (Buchmann, Dahmen and Hülsing, ePrint 2011/484; RFC 8391) is a balanced Merkle tree of
one-time keys. FXMSS keeps one Merkle tree (`CON-merkle-tree`) of WOTS+C keys (`CON-wots-c`) but lets
the signer choose where the keys sit. The root is always at height 255, so a leaf's height says how
deep it is, and a signature at depth `d` carries `d` path nodes.

**Shapes.** The signer fixes a two-byte structure (shape, depth) at key generation and stores it in the
secret key:

- **UXMSS** (`CON-uxmss`): a left-leaning spine; signature `q` uses a leaf at depth `q`, so the first
  signatures are tiny (548 bytes) and each later one is 16-17 bytes larger; depth + 1 signatures in all.
- **BXMSS** (`CON-bxmss`): a balanced tree of depth up to 64; every signature is the same size and the
  budget is `2^depth`, at the cost of key generation that grows with `2^depth`.

**Verifier.** It reads the leaf height (the indicator byte) and index from the signature, recomputes
the WOTS+C public key and walks the path, ordering children by the index bits and hashing each node
under its own height and index. Nothing in verification depends on the shape, so the signer can choose
it freely; the per-node addresses stop paths from one position or shape being grafted onto another.

**State.** Each leaf may sign once, so the signer keeps a counter (`CON-state-counter`) that selects the
next leaf; when it is unavailable or exhausted, SHRINCS falls back to its stateless SLH-DSA path.
