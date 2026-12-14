---
id: "FND-000116"
type: "finding"
title: "SHRINCS.md declares no requirement key words, and states its state-safety rules in lowercase must"
summary: "SHRINCS.md never declares RFC 2119 or BCP 14 key words yet mixes MUST (6 uses) and must (about 43). In On Managing State the six state-safety rules use lowercase must, and only the fallback rule uses MUST. A reader applying the usual BIP convention could read the core rules as advisory."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-11"
updated: "2026-12-11"
license: "MIT"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2874-2899"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2874-L2899"
links:
  - type: "about"
    target: "SPC-on-managing-state"
finding_type: "docs"
claim: "Under the condition that a reader interprets SHRINCS.md with the requirement key-word convention many BIPs adopt (RFC 2119 and RFC 8174, where only uppercase words are requirements), the document gives no basis for that reading and no alternative. It contains no key-word declaration, yet uses uppercase MUST or MUST NOT six times (L302, L1592, L2142, L2143, L2237, L2897) and lowercase must about 43 times. In On Managing State (L2874-2899), all six state-safety rules use lowercase must: no backup and restore, no unprotected storage, no export or import, no concurrent signing, increment before returning, and record exhaustion before the last signature (L2888-2893). Only the stateless-fallback rule uses MUST (L2897). Contrary to the section's own statement that these practices are absolutely critical (L2884), the document leaves it to the reader whether the lowercase rules carry the same force as the uppercase one."
targets: ["SPC-on-managing-state"]
claimed_severity: "informational"
assumptions:
  - "Readers and implementers commonly apply RFC 2119 conventions to BIP drafts, and many BIPs declare them explicitly."
  - "No text elsewhere at R0 declares how requirement words are to be read; a search for RFC 2119, RFC 8174, BCP 14 and key words finds none."
evidence: "Reading only; nothing executed. SHRINCS.md at PIN-R0-bip (blob 0aa1d997): a full-text search finds no RFC 2119, RFC 8174 or BCP 14 reference and no key-words paragraph. Uppercase MUST or MUST NOT appears at L302, L1592, L2142, L2143, L2237 and L2897; lowercase must appears 43 times, counted with a word-boundary search. On Managing State: L2884 calls careful state management absolutely critical; L2886 introduces the dangerous practices; L2888-2893 state the six rules with lowercase must; L2895 uses 'highly encouraged'; L2897 states the fallback with MUST. A search of SHRINCS/shrincs-bip issues for RFC 2119, BCP 14 and MUST titles found no report."
finder_confidence: 0.7
prior_art: "Checked all findings on main at the time of writing and the coverage notes for this section (including COV-LSE-000016, 000017 and 000019, and FND-000010 on replicated state): none raises key-word conventions. Upstream SHRINCS/shrincs-bip issue searches for RFC 2119, BCP 14, normative and MUST returned nothing on this point; issue 140 lists the before-returning versus before-signing wording, a different item."
task: "TASK-000032"
lease: "LSE-000153"
---

# SHRINCS.md declares no requirement key words, and states its state-safety rules in lowercase must

## Claim

`SHRINCS.md` at R0 has no requirement key-word declaration, yet it uses both forms: uppercase `MUST` six times and
lowercase `must` about 43 times. In On Managing State, every one of the six state-safety rules uses lowercase `must`.
Only the stateless-fallback rule uses `MUST`. The document gives no basis for deciding whether the lowercase rules
bind with the same force.

## Why it matters

- **These are the rules that prevent leaf reuse.** They forbid backup and restore, unprotected storage, export and
  import, and concurrent signing, and they order persistence before release. Two signatures on one leaf typically
  allow forgery in about 2^38 hash queries (`COV-LSE-000144`).
- **Readers often assume RFC 2119.** Many BIPs adopt RFC 2119 and RFC 8174, under which only the uppercase form is a
  requirement. A reader who assumes that convention here would conclude that the fallback rule is mandatory but the
  six safety rules are not.
- **The reading is plausible.** The section itself mixes forms: lowercase rules, "highly encouraged" for storage
  advice, and uppercase for the fallback. That makes the weaker reading look deliberate.

## Suggested resolution

- Add the standard key-words paragraph (RFC 2119 and RFC 8174), and write every requirement in uppercase, including
  the six rules at L2888-2893.
- Or state at the top that all uses of "must" are requirements, regardless of case.

## Not claimed

- No claim that the authors intend the lowercase rules as advisory. The surrounding text calls them absolutely
  critical.
- No effect on verification or consensus. This concerns signer-side requirements only.
