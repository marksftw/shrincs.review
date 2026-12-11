---
id: "CON-qrom"
type: "concept"
title: "Quantum random-oracle model (QROM)"
summary: "Quantum random oracle model: the hash is an oracle the adversary may query in superposition. Proof steps that record or reprogram classical queries do not carry over directly, so post-quantum claims need QROM bounds. SHRINCS claims 64-bit quantum security; the pinned QROM bounds reach about 2^58."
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
  - type: "explains"
    target: "SPC-rationale"
  - type: "depends-on"
    target: "CON-hash-function"
  - type: "explains"
    target: "SPC-stateless-parameters"
  - type: "cites"
    target: "PIN-R0-sa"
sources:
  - url: "https://eprint.iacr.org/2010/428"
    accessed: "2026-12-10"
license: "MIT"
---

# Quantum random-oracle model (QROM)

Security proofs for hash-based signatures usually treat the hash as a **random oracle**: a public
function that gives an independent random answer to each new input. In the classical random oracle
model (ROM) the proof can watch which inputs the adversary queries and can **reprogram** answers.

A quantum adversary can evaluate the hash on a superposition of inputs. Boneh et al. ("Random Oracles
in a Quantum World", ePrint 2010/428) introduced the **quantum random oracle model (QROM)** to capture
this and showed that classical proof techniques such as recording queries and reprogramming do not
carry over automatically. Some can be rescued with dedicated QROM lemmas, usually at a cost in the
bound.

**Generic quantum costs for an `n`-bit output.** Preimages take about `2^(n/2)` queries (Grover) and
collisions about `2^(n/3)` (Brassard-Høyer-Tapp). With `n = 128` this is why category 1 hash-based
signatures are described as giving 64 bits of quantum security.

**In SHRINCS.** `SHRINCS.md` states 128 bits of classical and 64 bits of quantum security. The pinned
author-side analysis (PIN-R0-sa) proves bounds in both models: classically they certify about 121 to
123 bits in its query-counting sense, while its QROM bounds reach 1 at about 2^58 to 2^59 queries, and
on the stateless path a reprogramming step leaves a query-independent term near 2^-44 for 2^40
signatures. The only reprogramming-free bound is stated for classical adversaries. This gap between
the claim and the certified quantum figures is FND-000014; the analysis treats it as a proof artefact
to be removed.
