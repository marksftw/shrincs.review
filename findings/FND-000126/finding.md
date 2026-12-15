---
id: "FND-000126"
type: "finding"
title: "Motivation says stateful SHRINCS signatures are many times smaller than standardized hash-based schemes; against SP 800-208 LMS the gap is about 1.4x"
summary: "SHRINCS.md L38 says stateful SHRINCS signatures can be many times smaller than standardized hash-based schemes. That holds against SLH-DSA (13.23x). Against NIST SP 800-208's smallest LMS set, the 596-byte minimum key plus signature is 1.40x smaller, and 1.27x at equal tree height."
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
    lines: "35-39"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L35-L39"
links:
  - type: "about"
    target: "SPC-motivation"
finding_type: "docs"
claim: "Under the condition that 'standardized hash-based signature schemes' at SHRINCS.md L38 includes the stateful schemes NIST standardizes in SP 800-208 (LMS/HSS and XMSS), the claim that stateful SHRINCS signatures 'can be many times smaller' is overstated. The smallest SHRINCS public key plus stateful signature is 596 bytes (48 + 548). The smallest SP 800-208 HSS configuration (L=1, LMS_SHA256_M24_H5 with LMOTS_SHA256_N24_W8) is 836 bytes (52 + 784): 1.40x larger. Its bare LMS signature is 780 bytes against 548 (1.42x). At equal tree height (a depth-5 balanced SHRINCS tree, 612-byte signature) the ratio is 1.27x. The XMSS-SHA2_10_192 total is 1,544 bytes (2.59x). The 'many times' figure that L39 quantifies, 13.23x, is against the stateless SLH-DSA-SHA2-128s only."
targets: ["SPC-motivation"]
claimed_severity: "informational"
assumptions:
  - "SP 800-208 (LMS/HSS, XMSS and XMSS^MT with SHA-256 and SHA-256/192) counts as a standardized hash-based signature scheme; RFC 8554 and RFC 8391 specify the encodings."
  - "Sizes follow RFC 8554 Section 5.4 and 4.5 (LMS and LM-OTS signatures) and RFC 8391 (XMSS), with the n=24 parameter sets SP 800-208 adds."
  - "SP 800-208 has no 16-byte (n=16) parameter sets, so part of the gap reflects SHRINCS's shorter hash output, not its construction."
evidence: "Reading and arithmetic only; nothing executed except my own size script. SHRINCS.md at PIN-R0-bip: L36-38 introduce the stateful path and state that stateful SHRINCS signatures 'can be many times smaller than those of standardized hash-based signature schemes'; L39 quantifies 13.23x against SLH-DSA-SHA2-128s and 6.26x against ML-DSA-44; L53 and L354 cite RFC 8391 for XMSS. Derived Constants give a 548-byte minimum stateful signature and a 48-byte public key. LMS sizes: LM-OTS p for n=24, w=8 is u + v = 24 + 2 = 26; LMS signature = 4 + (4 + 24 + 26*24) + 4 + 5*24 = 780; HSS with L=1 adds 4 bytes to the signature (784) and 4 to the 48-byte LMS public key (52). The same formulas give 900 (H10, W8), 1,380 (H5, W4) and 1,292 (n=32, H5, W8). XMSS-SHA2_10_192: len = 48 + 3 = 51; signature = 4 + 24 + 51*24 + 10*24 = 1,492; public key = 4 + 2*24 = 52."
finder_confidence: 0.6
prior_art: "All findings on main and the Motivation coverage notes (COV-LSE-000070 and 000112, which verified the 13.23x and 6.26x ratios) were checked; none compares with SP 800-208. Upstream SHRINCS/shrincs-bip issue searches for LMS, XMSS, 800-208 and 'smaller' found nothing on this point; issue 105 discusses the unified design, not size claims."
task: "TASK-000001"
lease: "LSE-000169"
---

# Motivation says stateful SHRINCS signatures are many times smaller than standardized hash-based schemes; against SP 800-208 LMS the gap is about 1.4x

## Claim

Motivation (L38) says stateful SHRINCS signatures "can be many times smaller than those of standardized hash-based
signature schemes". The quantified comparison on the next line (13.23x) is against SLH-DSA, which is stateless.
NIST also standardizes stateful hash-based signatures in SP 800-208: LMS/HSS and XMSS. Against those, SHRINCS's
stateful advantage is modest.

| Scheme (smallest configuration) | Public key | Signature | Total | vs SHRINCS (596) |
|:--|--:|--:|--:|--:|
| SHRINCS, stateful, depth-1 leaf | 48 | 548 | 596 | 1.00x |
| SP 800-208 HSS L=1, LMS M24 H5, LM-OTS N24 W8 | 52 | 784 | 836 | 1.40x |
| SP 800-208 HSS L=1, LMS M24 H10, LM-OTS N24 W8 | 52 | 904 | 956 | 1.60x |
| SP 800-208 XMSS-SHA2_10_192 | 52 | 1,492 | 1,544 | 2.59x |
| SLH-DSA-SHA2-128s (as L39) | 32 | 7,856 | 7,888 | 13.23x |

At equal tree height, a depth-5 balanced SHRINCS key signs in 612 bytes against LMS H5's 780, a ratio of 1.27x.

## Why it matters

Motivation is where readers weigh SHRINCS's added complexity against simpler options. Its stateful path is justified
by size (L35-38). If "standardized hash-based signature schemes" is read to include SP 800-208, which is the natural
reading for a reader who knows NIST's hash-based standards, then the text overstates the gain from the stateful
path. SHRINCS's distinct contributions are the stateless fallback and the unbalanced tree. Its size against a
standardized stateful scheme is not one of them.

## Suggested resolution

Either of these:

- Narrow L38 to the stateless standard: "many times smaller than SLH-DSA, the standardized stateless hash-based
  scheme".
- Add a sentence comparing with SP 800-208 LMS and XMSS, saying that SHRINCS's stateful signatures are of similar
  size and that its distinct advantages are the stateless fallback and the cheap unbalanced tree for keys used only
  a few times.

## Not claimed

- No claim that the L39 ratios are wrong. They recompute exactly (`COV-LSE-000070`).
- No claim that LMS or XMSS could replace SHRINCS. They lack the stateless fallback, and SP 800-208 restricts them
  to settings where state is managed, which is close to the risk On Managing State addresses.
- Part of the gap comes from SHRINCS's 16-byte hash output. SP 800-208's smallest output is 24 bytes, so this is
  not a construction-for-construction comparison.
