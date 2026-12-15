---
id: "CON-qrom"
type: "concept"
title: "Quantum random-oracle model (QROM)"
summary: "Proof model where a quantum adversary queries the hash in superposition, so classical query recording and reprogramming do not carry over. SHRINCS.md claims 64-bit quantum security (category 1); the pinned QROM bounds certify about 2^58, unchanged at R1 (FND-000014)."
authors: [6456095, 3104223, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
links:
  - type: "explains"
    target: "SPC-rationale"
  - type: "explains"
    target: "SPC-abstract"
  - type: "explains"
    target: "SPC-stateless-parameters"
  - type: "depends-on"
    target: "CON-hash-function"
  - type: "cites"
    target: "PIN-R1-sa"
  - type: "cites"
    target: "CON-security-analysis-map"
  - type: "cites"
    target: "FND-000014"
sources:
  - url: "https://eprint.iacr.org/2010/428"
    accessed: "2026-12-11"
  - url: "https://csrc.nist.gov/pubs/fips/205/final"
    accessed: "2026-12-11"
  - url: "https://csrc.nist.gov/projects/post-quantum-cryptography/post-quantum-cryptography-standardization/evaluation-criteria/security-%28evaluation-criteria%29"
    accessed: "2026-12-11"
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

**At R1** (`PIN-R1-bip`, `SHRINCS.md` blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61`, read 2026-12-11):

- The claim is unchanged. Line 23 still targets NIST security category 1, which it gives as 128 bits of classical
  and 64 bits of quantum security.
- "Why NIST security category 1?" (lines 265-270) still matches BIP 340's classical level, and uses 16-byte hash
  outputs as in the FIPS 205 SHA2 category 1 sets.
- The rationale range this node explains moved from R0 lines 178-376 to R1 lines 180-392. Its R0→R1 changes are:
  - spelling ("SHA256" to "SHA-256");
  - a new subsection, "Why combine stateful and stateless signatures?", on seed-only recovery;
  - rewording of the budget example.

  None of them touches the security level or its justification.
- `PIN-R1-sa` is the same commit as `PIN-R0-sa` (`1507370c`), so the QROM figures above and the gap recorded in
  `FND-000014` stand at R1.

**References.**

- Boneh et al., "Random Oracles in a Quantum World" (ePrint 2010/428).
- NIST FIPS 205 (SLH-DSA), whose SHA2 category 1 sets fix the 16-byte output length SHRINCS uses.
- NIST's post-quantum evaluation criteria, which define the security categories.

This description is our own summary and makes no judgement about correctness.
