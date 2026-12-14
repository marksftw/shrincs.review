---
id: "CON-formal-verification-map"
type: "concept"
title: "Map of formal work on SHRINCS"
summary: "Which machine-checked artifacts cover which part of SHRINCS, and at which revision: author-side Rocq proofs of the WOTS+C leaf only (an older BIP commit, not R0) and two unmerged, AI-generated Lean drafts of the analysis papers. FXMSS, the composition and the QROM bounds are not yet formalised."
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
    target: "PIN-R0-libshrincs"
  - type: "cites"
    target: "PIN-R0-sa-lean-1"
  - type: "cites"
    target: "PIN-R0-sa-lean-2"
  - type: "cites"
    target: "CON-security-analysis-map"
  - type: "cites"
    target: "CON-wots-c"
sources:
  - url: "https://github.com/SHRINCS/libshrincs/blob/e33b4a62a686330f68b043e1c75ff70deeb8db71/proof/theorem.v"
    accessed: "2026-12-10"
  - url: "https://github.com/SHRINCS/Security-Analysis/tree/3c915682f2332b92809ea1cadaa1004485d59e38"
    accessed: "2026-12-10"
  - url: "https://github.com/kevaundray/SHRINCS-Security-Analysis/tree/70b8733c0252f4f1df34dd5baac0a09eeeb37034"
    accessed: "2026-12-10"
license: "MIT"
---

# Map of formal work on SHRINCS

| Artifact (pin) | Prover | What it covers | Revision and status |
|---|---|---|---|
| `SHRINCS/libshrincs` (PIN-R0-libshrincs) | Rocq 9.2 | The WOTS+C one-time leaf only: functional correctness, refinement of a C implementation, and a one-time security bound (main theorems in `proof/theorem.v`) | Author-side; targets BIP commit `86cfca6`, not R0; makes no claim about FXMSS |
| Lean draft 1 (PIN-R0-sa-lean-1) | Lean 4 | The three earlier analysis papers | Open, unmerged draft from a personal fork; AI-generated per its description |
| Lean draft 2 (PIN-R0-sa-lean-2) | Lean 4 | The reprogramming-techniques note | Open draft on `SHRINCS/Security-Analysis`; described as fully AI-generated and not reviewed by a human |

**What is not machine-checked at R0.** The FXMSS tree and its shape-agnostic verification, the
composition of the two paths, the stateless SLH-DSA instance with SHRINCS parameters, and the bounds in
the main analysis (including the QROM bounds behind the quantum claim, FND-000014) exist only as
pen-and-paper arguments in the author-side analysis (`CON-security-analysis-map`). The Rocq leaf proof
predates R0, so changes since `86cfca6` (for example the 8-byte padding in `H_grind`) are outside it.

**Using these artifacts in review.** The drafts are review inputs, not evidence of correctness; this
project never runs untrusted Lean or Rocq on contributor machines, and relies on isolated-runner logs
instead. The upstream security-proof write-up is tracked as `SHRINCS/shrincs-bip` issue 29
(`CON-prior-art-security-proof-issue-29`).
