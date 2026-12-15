---
id: "FND-000148"
type: "finding"
title: "SHRINCSNET node vectors miss multi-byte leaf-index widths and several P2MR rules other implementations rely on"
summary: "The node's published vectors leave consensus paths unexercised: shrincs_vectors.json has no stateful signature at leaf-index widths of 2 to 7 bytes (depths 9 to 56) or depth 255. p2mr_script_vectors.json omits single-leaf trees and the Tripwire, and drops witness-policy results."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/test/data/shrincs_vectors.json"
    blob: "29175c1f53f024838b0aced093c51f31e63813f2"
    lines: "1-329"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/shrincs_vectors.json#L1-L329"
  - pin: "PIN-R1-net-node"
    path: "src/test/data/p2mr_script_vectors.json"
    blob: "4e357b50574dc2e5c053ace195c1c0aa7d616b5c"
    lines: "1-1217"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/p2mr_script_vectors.json#L1-L1217"
  - pin: "PIN-R1-net-node"
    path: "test/functional/feature_p2mr.py"
    blob: "3e9387acd9aec9119c7053ecd25b466d0b985882"
    lines: "500-558"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/test/functional/feature_p2mr.py#L500-L558"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "258-270"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L258-L270"
links:
  - type: "about"
    target: "PIN-R1-net-node"
finding_type: "vector-gap"
claim: "Under the condition that another implementation of the SHRINCSNET P2MR and SHRINCS rules is checked against the node's published vectors, as doc/p2mr-pqc.md L258-270 invites, several consensus paths go unexercised at the R1 node pin. In shrincs_vectors.json (41 entries) every valid stateful signature has leaf depth 1-4 (a 1-byte index) or 63-70 (an 8-byte index), so leaf-index widths of 2 to 7 bytes (depths 9 to 56), the leaf-index range rejection at any width above 1 byte, and the maximum depth 255 are never exercised, and no balanced key is deeper than 3. p2mr_script_vectors.json contains only the spends of feature_p2mr.py test_cases: single-leaf trees (anyone-can-spend, non-standard) and Tripwire spends are tested elsewhere and not written out, despite the doc saying the file has every spend of the test. Its standard_error field reports the script result instead of the mempool's witness-policy refusal for annex and ECC elements of 198-520 bytes. The validation-weight budget is not exercised by either file."
targets: ["PIN-R1-net-node"]
claimed_severity: "informational"
assumptions:
  - "The vector files are meant as a cross-implementation reference, as doc/p2mr-pqc.md L258-270 states for p2mr_script_vectors.json, and shrincs_tests.cpp's comment states for shrincs_vectors.json."
  - "No other file at the pin publishes vectors for these paths; the unit tests malformed_input and test_depth_zero check the node only."
evidence: "Reading only; nothing executed except my own script that tabulated the JSON. Blobs checked against PIN-R1-net-node. shrincs_vectors.json: indicator bytes of valid stateful entries are 251-254 (depths 1-4), 252 (balanced depth 3) and 185-192 (depths 63-70); the only out-of-range leaf index is at depth 3; entries with indicator 0 (depth 255) are invalid by length only. src/crypto/shrincs.cpp computes the index width as (min(depth, 64) + 7) / 8 and rejects leaf_index >= 2^depth below depth 64, code no vector reaches for widths 2-7. p2mr_script_vectors.json: 152 entries; none is a single-leaf tree or Tripwire spend; feature_p2mr.py L518 maps NONSTD_WITNESS cases to the script error, so the annex case and the 198 and 520 byte ECC element cases show standard_error null; test_depth_zero (L540-558) and test_tripwire do not dump vectors. No entry approaches the 50-unit-per-check validation-weight budget."
finder_confidence: 0.85
prior_art: "Checked findings on main and open PRs for vector-gap findings on the node pin and for shrincs_vectors or p2mr_script_vectors: none. The R0 note COV-LSE-000003 and FND-000005 concern the BIP repository's vectors, not the node's."
task: "TASK-000402"
lease: "LSE-000212"
---

# SHRINCSNET node vectors miss multi-byte leaf-index widths and several P2MR rules other implementations rely on

## Claim

The node pin publishes two vector files that other implementations are invited to check against. Both are
thorough where they reach, but they leave several consensus paths unexercised.

### `shrincs_vectors.json` (41 entries, 5 keys)

| Covered | Not covered |
|:--|:--|
| Unbalanced depths 1, 4 and 70; balanced depths 0 and 3 | Any balanced key deeper than 3 |
| Valid leaf depths 1-4 (1-byte index) and 63-70 (8-byte index) | Leaf depths 9-56, the 2- to 7-byte index widths |
| Leaf-index range rejection at depth 3 | Range rejection at any multi-byte width (e.g. depth 9, index 512) |
| Stateless signatures, a depth-zero key | A valid signature at depth 255 (indicator 0, 4,619 bytes) |
| Messages of 0, 32, 33 and 200 bytes; contexts of 0, 1, 10 and 255 bytes | A long message |

The node's own index-width code (`(min(depth, 64) + 7) / 8` bytes, and the range check below depth 64) is correct
as written. But an independent implementation with an off-by-one in that width, or a range check that only works
for one byte, would pass every vector here.

### `p2mr_script_vectors.json` (152 entries)

- **Single-leaf trees and the Tripwire.** These are spent in `test_depth_zero` and `test_tripwire`, but only
  `test_cases` writes vectors. The doc says the file holds every spend of the test (L266-267).
- **Witness-policy results.** `standard_error` falls back to the script result for cases the mempool refuses with
  `bad-witness-nonstandard` (`feature_p2mr.py` L518). So the annex spend and the 198-byte and 520-byte ECC
  element spends read as standard, though the node refuses to relay them.
- **The validation-weight budget.** No entry tests the 50-unit-per-signature-check budget, which matters more
  here because SHRINCS checks are much slower than secp256k1 ones (doc, Limits).

## Why it matters

The vectors are offered for other implementations (doc L258-270), and SHRINCSNET runs as a shared signet. A
divergence in multi-byte index parsing or in the single-leaf rule would split an implementation from the node with
no vector to catch it.

## Suggested resolution

- Add stateful vectors at depths 9, 16, 56 and 255, including an index at the top of each width's range and one
  just past it.
- Add a balanced key of depth 9 or more.
- Dump the single-leaf and Tripwire spends.
- Record the witness-policy refusal in its own field.
- Add a spend at and just over the validation-weight budget.

## Not claimed

- No bug in the node. The code paths named above read correctly. This finding is about what the vectors exercise.
