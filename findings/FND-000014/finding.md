---
id: "FND-000014"
type: "finding"
title: "SHRINCS.md states 64-bit quantum security, but the pinned QROM bounds certify about 58 bits and floor at 2^-44"
summary: "SHRINCS.md L21 states 64 bits of quantum security. The pinned analysis's QROM bounds reach 1 at about 2^58 to 2^59.2 queries, and the stateless bound has a work-free floor near 2^-44 from ITSR reprogramming with 2^40 signatures. The only bound without it is classical-only."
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
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "16-23"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L16-L23"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "263-268"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L263-L268"
  - pin: "PIN-R0-sa"
    path: "SHRINCS-Security-Analysis.pdf"
    symbol: "Abstract (Concrete bounds); Sections 6.4, 6.5 (Table 7), 7; Theorem F.3"
    permalink: "https://github.com/SHRINCS/Security-Analysis/blob/1507370cb408d53e527c4411de88079adf7f2972/SHRINCS-Security-Analysis.pdf"
  - pin: "PIN-R0-sa"
    path: "ITSR-Classical.pdf"
    symbol: "Section 1 (Introduction)"
    permalink: "https://github.com/SHRINCS/Security-Analysis/blob/1507370cb408d53e527c4411de88079adf7f2972/ITSR-Classical.pdf"
links:
  - type: "about"
    target: "SPC-stateless-parameters"
  - type: "about"
    target: "CON-qrom"
finding_type: "discrepancy"
claim: "Under the stateless parameters of SHRINCS.md at R0 (n = 16, total hypertree height 45, k = 10, a = 13, a budget of 2^40 signatures), SHRINCS.md states that the instance targets NIST category 1 with 128 bits of classical and 64 bits of quantum security (L21) and only notes that a work-in-progress proof is available (L22). The pinned security analysis does not certify the quantum figure. Its QROM bounds reach 1 at about 2^58.0 to 2^59.2 hash queries (abstract, Concrete bounds), and on the stateless path the bound has a value of about 2^-44 with no hash queries at all, set by the randomizer part of the ITSR term, which still uses adaptive reprogramming in the quantum setting (Section 6.4; Section 6.5, Table 7; Theorem F.3). The only ITSR bound that avoids reprogramming (ITSR-Classical.pdf, quoted as Theorem F.1) is stated for classical adversaries, and its author says none of its statements transfers to quantum adversaries automatically (ITSR-Classical.pdf, Section 1). The analysis lists a tighter quantum ITSR bound as open work (Section 7). Contrary to L21, the 64-bit quantum level is therefore a target, not a property the pinned analysis establishes, and SHRINCS.md does not say so."
targets: ["SPC-stateless-parameters", "CON-qrom", "PIN-R0-sa"]
claimed_severity: "medium"
severity_argument: "Fits the medium row, 'a measurable loss of security margin that keeps the property intact', read as certified margin: the pinned QROM bounds certify about 58 to 59 bits of hash-query count instead of 64, and the stateless path carries a work-independent term near 2^-44. No attack is claimed, and the analysis itself treats the gap as a proof artefact to be removed, which keeps this below high. The project's in-scope range for classical-ROM-only reductions behind post-quantum claims (pq-reduction-buff) is medium to high."
assumptions:
  - "The figures are those of the pinned drafts at commit 1507370c (PDF SHA-256 verified: SHRINCS-Security-Analysis.pdf 3ca0b863..., ITSR-Classical.pdf 8cbbcbf9...); later drafts may close the gap."
  - "'64 bits of quantum security' in SHRINCS.md L21 is read as a claim that a quantum adversary needs about 2^64 work, which a bound that reaches 1 at 2^58 queries, or that is near 2^-44 at zero queries, does not certify."
  - "No statement is made about attacks; the claim concerns what the pinned analysis certifies against what SHRINCS.md states."
evidence: "Reading only; nothing was executed. Both PDFs were downloaded at the pinned commit and their SHA-256 values matched PIN-R0-sa. SHRINCS.md at PIN-R0-bip: L21 (category 1, 128 bits classical and 64 bits quantum), L22 (link to the work-in-progress proof), L263-268 (why category 1), L393-405 (stateless parameters). SHRINCS-Security-Analysis.pdf: the abstract's Concrete bounds paragraph (classical bounds certify about 121.4 to 122.7 bits; quantum bounds reach 1 at about 2^58.0 to 2^59.2 hash queries); Section 6.4 (the stateless value at zero queries is set by the randomizer part of the ITSR term with 2^40 signing queries, about 2^-44); Section 6.5, Table 7 (quantum ITSR randomizer part 4*sqrt(S/2^n) or 32*S/2^n with S = pq + p(p-1)/2 + 1; at p = 2^40, q = 0 this is about 2^-22.5 or 2^-44); Theorem F.3 (quantum ITSR bound via reprogramming); Section 7 (a tighter quantum ITSR bound is open). ITSR-Classical.pdf, Section 1: the result is for classical adversaries, no QROM bound is claimed, and for r = 2^40 and a 128-bit randomizer the known QROM form gives about 2^-22.5 at zero queries."
finder_confidence: 0.75
prior_art: "Checked the CON-prior-art nodes (CON-prior-art-security-proof-issue-29 records upstream issue 29, the open security-proof tracker), FND-000004 to FND-000010 and earlier coverage notes. `SHRINCS/Security-Analysis` issue 3 (open) concerns the quantum bound of the stateful path for custom shapes with many leaves, not the stateless floor or the SHRINCS.md claim; issues 1 and 2 concern Lean formalisation. `SHRINCS/shrincs-bip` searches for QROM, quantum security and ITSR found no issue on this gap (issue 20 concerns rationale text). The analysis itself names the open problem (Section 7); this finding is that SHRINCS.md states the 64-bit quantum level without that caveat."
task: "TASK-000061"
lease: "LSE-000024"
---

# SHRINCS.md states 64-bit quantum security, but the pinned QROM bounds certify about 58 bits and floor at 2^-44

## Claim

`SHRINCS.md` L21 states that the specified instance gives 128 bits of classical and 64 bits of quantum security. The
pinned security analysis certifies the classical figure in its query-counting sense (about 121 to 123 bits). It
does not certify the quantum one:

- **The bounds reach 1 too early.** Its QROM bounds reach 1 at about 2^58.0 to 2^59.2 hash queries.
- **There is a floor that needs no work.** On the stateless path, the bound is already about 2^-44 with no hash
  queries at all. The value comes from the reprogramming step of the ITSR argument with 2^40 signing queries and a
  128-bit randomizer.

The one ITSR bound that avoids that step is a classical-ROM result, and its own paper says it does not carry over to
quantum adversaries. `SHRINCS.md` gives the 64-bit quantum figure without this caveat. It only links a
work-in-progress proof (L22).

## Why it matters

- **Readers will take the figure as established.** A reader of `SHRINCS.md` alone will take 64-bit quantum security
  as established for both paths, including the stateless fallback used whenever state is lost.
- **The stateless path is the weak point.** It is where the gap sits, because the 2^40 signing budget enters the
  quantum reprogramming term quadratically (S grows as p^2/2).
- **The project expects this kind of gap.** Classical-ROM-only reductions behind post-quantum claims are listed in
  launch scope.

## Suggested resolution

- In `SHRINCS.md`, state that the 64-bit quantum level is the target. Say that the current QROM analysis certifies
  about 58 to 59 bits, with a stateless floor near 2^-44 caused by the quantum ITSR reprogramming term, and that a
  tighter quantum ITSR bound is open. Or point to the section of the analysis that says this.
- When the open quantum ITSR bound lands, update the statement and remove the caveat.

## Not claimed

- No attack on SHRINCS, and no claim that its quantum security is below 64 bits. A weak bound is not an attack, and
  the analysis expects the reprogramming loss to be removable.
- No restatement of the papers' arguments as fact. The figures above are what the pinned drafts state.
- No claim about the stateful path beyond the full-scheme figures. Its large-tree case is covered upstream in
  `SHRINCS/Security-Analysis` issue 3.
