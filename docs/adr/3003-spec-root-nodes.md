# 3003 — Spec root nodes and companion documents

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §11.4 (spec-section `part-of` its spec pin's root node), REQ-1102; 02 §4, §6.5, §7.1

## Context
`PIN-R0-bip` covers several files (SHRINCS.md, docs/state.md, scripts). CHECKSIGMUX has two documents. The spec does
not say what a "root node" is.

## Decision
- `SPC-shrincs-md` is the root of `PIN-R0-bip` and `SPC-checksigmux` the root of `PIN-R0-csm`; each root is
  `part-of` its PIN (the checker's reading of §11.4).
- Every SHRINCS.md section node is `part-of SPC-shrincs-md` directly (no intermediate nesting, to keep one rule);
  nesting is described in prose.
- `SPC-docs-state-md` is `part-of SPC-shrincs-md` as a companion document of the same pin.
- Where docs/02 gives only a heading line, `lines` is that single line and the node says the extent is unverified;
  a `graph-curation` seed task asks contributors to record the real extents.
