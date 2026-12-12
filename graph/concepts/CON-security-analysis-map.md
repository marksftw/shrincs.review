---
id: "CON-security-analysis-map"
type: "concept"
title: "Map of the SHRINCS security analysis"
summary: "Which of the four author-side analysis drafts pinned at R0 covers which part of SHRINCS and in which model: the main EUF-CMA analysis (classical ROM and QROM), a classical ITSR bound, a quantum undetectability bound and a note on reprogramming. None covers BUFF, state handling or CHECKSIGMUX."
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
  - type: "cites"
    target: "PIN-R0-sa"
  - type: "cites"
    target: "CON-qrom"
  - type: "cites"
    target: "CON-buff-security"
  - type: "cites"
    target: "CON-formal-verification-map"
  - type: "explains"
    target: "SPC-rationale"
sources:
  - url: "https://github.com/SHRINCS/Security-Analysis/tree/1507370cb408d53e527c4411de88079adf7f2972"
    accessed: "2026-12-10"
license: "MIT"
---

# Map of the SHRINCS security analysis

All four documents are author-side research drafts, not peer reviewed, pinned by SHA-256 as
PIN-R0-sa (commit `1507370c`). This node says what each covers; it does not restate their arguments.

| Document | Covers | Model | Notes |
|---|---|---|---|
| `SHRINCS-Security-Analysis.pdf` (131 pages, draft of 2026-11-18) | Unforgeability (EUF-CMA) of the full scheme: the stateful FXMSS/WOTS+C path for every admissible shape, the stateless SLH-DSA path, and their composition | Classical ROM and QROM | Concrete bounds: about 121 to 123 bits classically (query-counting), QROM bounds reaching 1 at about 2^58 to 2^59 queries; rests on three stated conjectures |
| `ITSR-Classical.pdf` | Interleaved target-subset resilience of the SPHINCS+/SLH-DSA message hash, with exact constants and without reprogramming | Classical only | Used by the main analysis for its tighter classical stateless bound |
| `Undetectability.pdf` | A quadratic quantum bound for multi-target undetectability (SM-UD) of tweakable hashes | Quantum | Feeds the QROM figures |
| `Reprogramming-Techniques.pdf` (draft of 2026-12-08) | Reprogramming lemmas for QROM proofs of hash-based signatures | Quantum | Also formalised in an AI-generated Lean draft (`CON-formal-verification-map`) |

**Not covered by any of them:** properties against a malicious signer or key, such as message binding
(`CON-buff-security`, FND-000020); Bitcoin state handling (`CON-bitcoin-state-reuse`); and the
CHECKSIGMUX integration. The gap between the 64-bit quantum claim in `SHRINCS.md` and the QROM figures
is FND-000014 (`CON-qrom`).

**Revision.** The drafts describe a slightly earlier specification: the grinding hash `H_grind` uses
4 zero bytes before the counter in the analysis and 8 at R0, a change the analysis author has said the
proofs will follow; no stated bound depends on it (COV-LSE-000075).
