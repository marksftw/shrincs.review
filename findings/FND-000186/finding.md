---
id: "FND-000186"
type: "finding"
title: "bdk-dev's SHRINCS signers check a leaf only against the prevout the PSBT supplies, so one hostile PSBT can spend a small key's whole compact budget"
summary: "ShrincsSigner::sign_psbt and p2mr::sign_pqc check a leaf only against the prevout the PSBT supplies, then reserve one state counter per input and distinct leaf, with no per-call limit. The PSBT's author can spend a small key's compact budget (17 in the examples) in one call. No reuse, no forgery."
authors: [289396684]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
  subagents:
    - model: "claude-sonnet-5-5"
      role: "candidate note, source check, citation check"
    - model: "claude-mythos-5-2"
      role: "final read, rewrite of the text"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "1-55"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L1-L55"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "107-130"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L107-L130"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "236-269"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L236-L269"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "271-363"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L271-L363"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/sighash.rs"
    blob: "7ae0056f1f21b005f37f6477382342f3b8c001c3"
    lines: "40-105"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/sighash.rs#L40-L105"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "28-62"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L28-L62"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "136-166"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L136-L166"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "310-346"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L310-L346"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "13-22"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L13-L22"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "24-59"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L24-L59"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "1-56"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L1-L56"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "136-144"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L136-L144"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "199-222"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L199-L222"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "398-473"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L398-L473"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "58-90"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L58-L90"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "199-284"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L199-L284"
  - pin: "PIN-R1-net-wallet"
    path: "tests/shrincs.rs"
    blob: "94b3afdafff0b9832b9d8654c88d91b197fc64dd"
    lines: "339-405"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/tests/shrincs.rs#L339-L405"
  - pin: "PIN-R1-net-wallet"
    path: "tests/shrincs.rs"
    blob: "94b3afdafff0b9832b9d8654c88d91b197fc64dd"
    lines: "493-528"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/tests/shrincs.rs#L493-L528"
  - pin: "PIN-R1-net-wallet"
    path: "examples/shrincs.rs"
    blob: "a7e6b06c20b87982db3fdc7dcb243ffabd9a77ee"
    lines: "29-89"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/examples/shrincs.rs#L29-L89"
  - pin: "PIN-R1-net-wallet"
    path: "examples/p2mr_signet.rs"
    blob: "31dd1b092a5ea646e38bfa31f990ca9b59903115"
    lines: "46-47"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/examples/p2mr_signet.rs#L46-L47"
  - pin: "PIN-R1-net-wallet"
    path: "examples/p2mr_signet.rs"
    blob: "31dd1b092a5ea646e38bfa31f990ca9b59903115"
    lines: "240-256"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/examples/p2mr_signet.rs#L240-L256"
  - pin: "PIN-R1-net-wallet"
    path: "examples/p2mr_signet.rs"
    blob: "31dd1b092a5ea646e38bfa31f990ca9b59903115"
    lines: "269-296"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/examples/p2mr_signet.rs#L269-L296"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "127-130"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L127-L130"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "846-878"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L846-L878"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mux.rs"
    blob: "30c328b506f74a5de3cf6f6a0468747a2bf729ad"
    lines: "48-63"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L48-L63"
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "197-201"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L197-L201"
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "294"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L294"
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "2239-2244"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2239-L2244"
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "2985-2998"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2985-L2998"
  - pin: "PIN-R1-bip"
    path: "docs/state.md"
    blob: "67ab237bca8c7b68ae73153e3ab4020737dc9e9d"
    lines: "163-186"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/docs/state.md#L163-L186"
links:
  - type: "about"
    target: "PIN-R1-net-wallet"
  - type: "about"
    target: "PIN-R1-net-miniscript"
  - type: "about"
    target: "SPC-docs-state-md"
  - type: "about"
    target: "SPC-rationale"
  - type: "about"
    target: "CON-state-counter"
finding_type: "sec"
claim: "Under the condition that a SHRINCS key's signer at the wallet pin (ShrincsSigner::sign_psbt, or p2mr::sign_pqc) is given a PSBT that another party built, that party can make one call consume one state counter for every input and every distinct leaf script on it that holds the key (in p2mr::sign_pqc, for every such leaf and key of the signer, src/p2mr/mod.rs L421-456). A leaf counts when the input's prevout, as the PSBT states it, commits to the leaf. The only commitment check (src/shrincs/signer.rs L45-47; src/p2mr/mod.rs L215, through rust-miniscript-dev src/descriptor/mr.rs L852-878) compares the leaf with that PSBT-supplied prevout (src/shrincs/sighash.rs L93-95). The PSBT author writes the prevout. Neither function bounds the number of such leaves per call (signer.rs L281-283 and L314-361; p2mr/mod.rs L413-472). For the Structure::unbalanced(16) key of both examples, 17 of them spend every compact signature, and each later signature by the key is a 5777-byte stateless one. The doc comment on the check says a signer is never led to spend state for a leaf which cannot be used (signer.rs L26-28; p2mr/mod.rs L199-201). Read broadly, that promises more than the check gives: the check and its test cover only a prevout that does not commit to the leaf (tests/shrincs.rs L507-517). docs/state.md L167-168 calls the same effect, reached there through remote state storage, a denial of service."
targets: ["PIN-R1-net-wallet", "PIN-R1-net-miniscript", "SPC-docs-state-md", "SPC-rationale"]
claimed_severity: "low"
severity_argument: "Low row (policy/severity.yaml): 'A deviation with no plausible path to a broken property; defence-in-depth suggestions; edge-case non-interoperability with no security effect.' No counter is reused and nothing is forged. Each counter is stored as consumed before its signature is made (signer.rs L239-241, L254-268). The harm is the loss of a key's compact budget: each later spend through the depth-16 example key carries a 5777-byte signature instead of one of 548 to 789 bytes. The in-scope class bitcoin-state-reuse (medium and up) does not apply, because no state is reused. Not medium, for four reasons. SHRINCS.md L198 says an attacker who can request signatures can in principle exhaust any finite budget. The signer's own doc says each modified transaction consumes a new counter (signer.rs L120-123), so a party that can submit PSBTs can also spend the budget over several calls; what the missing prevout check adds is the one-call form that needs no coin. Both modules are marked experimental and not for real funds (src/shrincs/mod.rs L13, src/p2mr/mod.rs L19). A signer that signs hostile PSBTs unseen has larger problems than lost counters. The medium row's misuse-hazard clause is not claimed, for the same reasons. Not informational: the loss is concrete and permanent for the key, it needs no coin and one approval, and the doc comment, read broadly, promises more than the commitment check gives."
assumptions:
  - "The signer is given a PSBT that another party built or could change: a coordinator, a cosigner, or the host of the watch-only wallet. The crate separates the wallet, which holds no keys, from the signer (src/shrincs/mod.rs L43-52, src/p2mr/mod.rs L42-56)."
  - "The caller does not compare each input's outpoint and prevout with its own unspent outputs before signing. The library does not do it (src/shrincs/sighash.rs L86-105), and ShrincsSigner holds only a key, a store and a leaf bound (signer.rs L125-130)."
  - "The PSBT author knows the SHRINCS public key. The crate's tr() descriptors put the same SHRINCS key in the leaf of every address (src/shrincs/mod.rs L31-34)."
  - "The key has a small compact budget, such as a UXMSS key, which has depth + 1 compact signatures (SHRINCS.md L2241). Both examples use depth 16."
evidence: "Reading only. Nothing was built or run, and no network was used (test_network: none). Wallet pin shrincsnet/bdk-dev 88a2202: src/shrincs/signer.rs L26-55 (input_mux_leaves: output key from the prevout at L38, commitment check at L45-47), L107-130 (signer fields; the doc at L120-123 says each modified transaction consumes a new counter), L236-269 (sign_message: tree-size bound at L246-253, reserve at L254-256, then sign at L260-268), L271-363 (sign_psbt loops over all inputs at L281-283; sign_psbt_input is public at L288, returns early for a finalized input at L298-301 and for an input with no 0xc2 leaf at L303-310, and signs every kept leaf with the key at L314-361; the one skip of a kept leaf is an existing valid signature, L331-345); src/shrincs/sighash.rs L49-69 (the message takes the input index and the leaf hash) and L86-105 (psbt_prevouts returns witness_utxo as given, L93-95); src/shrincs/state.rs L28-62 (states; register never resets), L136-166 and L310-346 (register refuses a known key; reserve consumes the counter, FileStateStore writes it to disk first, and both return None once exhausted); src/p2mr/mod.rs L136-144 (the crate's P2MR descriptor repeats one leaf), L199-222 and L398-473 (sign_pqc: same shape, sign_message at L456 once for each input, leaf and key of the signer, same skip at L443-451); crates/shrincs/src/lib.rs L58-90 and L199-284 (sizes and capacity: an unbalanced tree of depth d has d + 1 compact signatures; at depth 16 they are 548 to 789 bytes); tests/shrincs.rs L339-405 (one sign_psbt call over the wallet's own inputs exhausts a depth-2 key) and L493-528 (the test of the check points a PSBT at another wallet's output). Miniscript pin 5365f5e: src/descriptor/mr.rs L846-878 (verify_p2mr_commitment compares the root with script_pubkey[2..] of the given prevout at L873, and needs one to 128 sibling hashes, L861-864 and L129); src/descriptor/mux.rs L48-63 (the 0xc2 leaf form of the P2TR signer). Spec pin 4a01ad5: SHRINCS.md L197-201, L294, L2239-2244, L2985-2998; docs/state.md L163-186."
finder_confidence: 0.8
prior_art: "The lead LEAD-auto-COV-LSE-000359-1 (raised in COV-LSE-000359, which I did not read) states the mechanism and asks whether it is reachable and whether the spec should bound it; this record answers it at the pins. Checked on main at a3531fd: the titles and summaries of the 19 published findings and the 10 graveyard records, the CON-prior-art-* nodes and the titles of the open pull requests. None has this root cause. FND-000160 (same wallet pin) is about where the example stores state. FND-000010 is about the replication advice in docs/state.md. FND-000018 is about deriving per-address keys; it bears only on the point that one key serves every address. GRV-000005 confirms the stateless fallback after exhaustion that this finding relies on. GRV-000002 covers restore. GRV-000009 records that the node runs 0xc2 only under P2MR, so the P2MR signer is the half a network enforces. The open task TASK-000407 covers the same file; I read no coverage note. Upstream, searched on 2026-12-12: `shrincsnet/bdk-dev` issues (dependency advisories only), `shrincsnet/rust-miniscript-dev` (no issues), and `SHRINCS/shrincs-bip` issues for PSBT, exhaustion, budget and witness_utxo. Nothing on this. `SHRINCS/shrincs-bip` issue 162 (open) is about re-issuing a signature after an interruption, a different case."
task: "TASK-000649"
lease: "LSE-000423"
---

# bdk-dev's SHRINCS signers check a leaf only against the prevout the PSBT supplies, so one hostile PSBT can spend a small key's whole compact budget

## Answer to TASK-000649

**Question:** can a PSBT prepared by someone else spend a key's whole stateful budget in one signing call?

**Yes, for a key with a small budget.** At the wallet pin (`shrincsnet/bdk-dev` `88a2202`), `ShrincsSigner::sign_psbt`
and `p2mr::sign_pqc` reserve one state counter for every (input, leaf) pair in which:

- the leaf holds the signer's SHRINCS key, and
- the prevout, as the PSBT states it, commits to the leaf.

A pair is one input and one distinct leaf script on it. The PSBT author writes those prevouts. Nothing bounds the
number of pairs in one call. A PSBT with as many pairs as the
key has compact signatures spends them all: 17 for the key of both examples. A large balanced tree is not claimed (see
Not claimed).

The lead behind the task (LEAD-auto-COV-LSE-000359-1) states this mechanism and asks two things.

- **Is it reachable in a multi-party PSBT flow?** Yes, wherever a signer is handed a PSBT that it did not build and
  signs without comparing the inputs with its own outputs. The crate's flow gives the signer a PSBT
  (`src/shrincs/mod.rs` L43-52). A leaf may hold keys of other signers (L50-51). The signer has no view of the
  wallet's outputs (`signer.rs` L125-130). Whether a deployment works that way is outside the pins: the shipped
  examples do not.
- **Should the spec say who may cause a counter to be consumed, and how a signer should bound it?** At R1 it says
  neither. On Managing State lists what must not happen to a counter and when it is updated (`SHRINCS.md`
  L2985-2998). It has no rule about signing requests. L197-201 discusses exhaustion by requests for the stateless
  budget and names manual approval or rate limiting. `docs/state.md` covers forced increments only for remote storage
  (L165-168). One sentence in either document, that a signer should bound or have approved the number of counters
  one request can consume, would cover it. That is a suggestion. The finding itself is against the wallet code.

Two leaf versions are called `0xc2` here (protocol 10.1). `ShrincsSigner` signs P2TR tapscript leaves of version `0xc2`
in the flag-byte form of `mux.rs` (`signer.rs` L1; `mux.rs` L48-49). `sign_pqc` signs P2MR leaves of the PQC leaf
version `0xc2` (`src/p2mr/mod.rs` L11). The defect has the same shape in both. It is in the signer, not in either set
of consensus rules. Only the P2MR form is enforced by a network (`src/shrincs/mod.rs` L17-20; `src/p2mr/mod.rs`
L21-23; GRV-000009).

## What the code does

**1. The only check uses the PSBT's own prevout.**

- `input_mux_leaves` (`signer.rs` L29-55) reads the output key from `prevout.script_pubkey` (L38). It keeps a leaf if
  `control_block.verify_taproot_commitment(secp, output_key, script)` holds (L45-47).
- That prevout is `prevouts[input_index]` (L312-314). It comes from `psbt_prevouts` (`sighash.rs` L86-105), which
  returns `input.witness_utxo` as it stands (L93-95). With only `non_witness_utxo`, it checks the txid against the
  PSBT's own unsigned transaction (L96-102). No descriptor, UTXO set or chain is consulted.
- For P2MR, `input_leaves` (`src/p2mr/mod.rs` L202-222) calls `verify_p2mr_commitment` (`mr.rs` L852-878) on the same
  kind of prevout (L215). That function compares the Merkle root of the supplied control block with
  `script_pubkey[2..]` of that prevout (L873). Apart from format checks (a P2MR script, the low bit of the control
  byte set, whole 32-byte hashes, a known leaf version), its only shape rules are at least one and at most 128
  sibling hashes (L857-867; `MR_MAX_DEPTH`, L129). Any 32 bytes serve as a sibling.

**2. Every pair that passes spends a counter.**

- `sign_psbt` loops over every input (`signer.rs` L281-283). `sign_psbt_input` signs every kept leaf that holds the
  key (L314-361).
- Each signature goes through `sign_message` (L347). It calls `store.reserve` (L254-256), then signs (L260-268).
  `FileStateStore::reserve` writes the new state to disk before it returns (`state.rs` L326-346).
- An input is passed over if it is finalized (L298-301) or has no `0xc2` leaf (L303-310). For a leaf that passes the
  check, the one skip is an existing valid signature by the key for the same message (L331-345). The message depends
  on the input index and the leaf hash (`sighash.rs` L49-69), so distinct inputs and distinct leaf scripts have
  different messages. Two entries with the same leaf script on one input share a message and cost one counter. The
  crate's own P2MR descriptor repeats one leaf that way (`src/p2mr/mod.rs` L138-144).
- `sign_pqc` has the same loops (`src/p2mr/mod.rs` L413-421). It calls `signer.sign_message` once for each input,
  leaf and key of the signer (L421-456), with the same skip (L443-451).
- Neither function compares the number of pairs with any limit. `max_leaves` (field at `signer.rs` L129, applied at
  L246-253) bounds the number of leaves of the stateful tree a signature may compute. It does not limit signatures
  per call.

**3. What the PSBT author needs.**

- The SHRINCS public key. The crate's `tr()` descriptors put the same SHRINCS key in the leaf of every address
  (`src/shrincs/mod.rs` L31-34).
- For each input, a `witness_utxo` whose script commits to a leaf with that key:
  - P2TR: a tree whose one leaf is `pk_mux(shrincs(KEY))` is enough. One leaf per input, with distinct outpoints,
    gives one pair per input. `src/shrincs/mod.rs` L37 gives such a one-leaf descriptor, and `tests/shrincs.rs`
    L339-405 signs the inputs of a wallet built that way. The commitment check itself is rust-bitcoin's
    `verify_taproot_commitment`, which is not at a pin.
  - P2MR: the tree needs one sibling hash. The sibling can be any 32 bytes.
  - By the shape of the PSBT fields, one input can also carry several distinct leaf scripts that hold the key, each
    under its own control block. Each is one more pair. This was read, not run.
- No coin on chain. The outpoints can be made up. A PSBT author who knows the wallet's descriptor can even use the
  wallet's own address scripts with made-up outpoints.

## Budget and sizes at the pin

| Key | Compact signatures | Size of each | Source |
|:--|:--|:--|:--|
| `Structure::unbalanced(16)`, both examples | 17 (counters 0 to 16) | 548 to 789 bytes | `lib.rs` L199-211, L226-249, L274-284; `examples/shrincs.rs` L33-39; `examples/p2mr_signet.rs` L46-47, L242, L251 |
| UXMSS at the spec's recommended depth 255 | 256 | up to 4,619 bytes | `SHRINCS.md` L2241-2244; `lib.rs` L69-70, L90 |
| Any key, once exhausted | none: stateless | 5,777 bytes | `lib.rs` L65, L88 |

A fresh example key therefore needs a PSBT with 17 pairs. A key at the recommended UXMSS depth needs 256. The size of a
UXMSS signature is `1 + 16 + ceil(d/8) + 514 + 16d` bytes for a leaf at depth `d` up to 64 (`lib.rs` L264-284, with
`WOTS_C_SIGNATURE_SIZE` = 514 from L67 and L89).

## What happens to the key

- **The compact path is gone for good.** When the last counter is used, the state becomes `Exhausted`
  (`state.rs` L38-43, L163; written to disk at L335-340 in `FileStateStore`). The stores never reset a key: `register`
  refuses one that already has state (`state.rs` L59-62, L139-143, L314-318).
- **Every later spend is larger.** `reserve` then returns `None` (`state.rs` L159-162, L337), and `sign_message` signs
  on the stateless path (`signer.rs` L254-268). Each later signature of the depth-16
  example key is 5,777 bytes instead of 548 to 789 bytes: about 7.3 to 10.5 times the signature size. `SHRINCS.md`
  L294 gives 10.54 for the smallest stateful signature. At depth 255 the largest compact signature is 4,619 bytes,
  so the gap is smaller there.
- **A partial attack also costs.** Each UXMSS counter spent makes the next compact signature 16 or 17 bytes larger,
  except the last, which is as long as the one before (`SHRINCS.md` L2239).
- **It reaches every address.** `docs/state.md` L179-186 advises a unique key per address with a few stateful
  signatures each. The crate's `tr()` descriptors use one SHRINCS key for every address (`src/shrincs/mod.rs` L31-34),
  so a drained budget makes every later spend of the wallet larger. FND-000018 covers the missing rule for per-address
  keys.
- **What the attacker gets.** Valid SHRINCS signatures, each on its own counter, over the messages of a transaction it
  wrote. They commit to prevouts it made up.

## Why it matters

- **Read broadly, the doc comment promises more than the check gives.** The comment on the check reads:

  > Anything else is ignored, so that a signer is never led to sign, and to spend state, for a leaf which cannot be used.

  Quoted from `shrincsnet/bdk-dev` at commit `88a2202a87c4cce92db474c5c0c4997ada2d4cab`, `src/shrincs/signer.rs` lines `27–28`, https://github.com/shrincsnet/bdk-dev/tree/88a2202a87c4cce92db474c5c0c4997ada2d4cab. Licence not asserted by GitHub. Not copied into this repository.

  `src/p2mr/mod.rs` L199-201 says the same. "Anything else" means a leaf that does not follow a known template, or
  that the spent output does not commit to (L26-27). The code applies that test to the prevout the PSBT supplies.
  The test of the check covers that case: it points a PSBT built for the key at another wallet's output and asserts
  that no counter is spent (`tests/shrincs.rs` L507-517). A leaf of an output that does not exist also cannot be
  used, and the check does not stop it. That broad reading of the comment is mine. The code does not state it.
- **The design hands the signer PSBTs.** The wallet holds no keys, and signing is a separate step on a PSBT
  (`src/shrincs/mod.rs` L43-52; `src/p2mr/mod.rs` L42-56). `ShrincsSigner` holds only a key, a store and a leaf bound
  (`signer.rs` L125-130). It has no view of the wallet's unspent outputs.
- **The state guide names the effect.** In its threat model for remote state storage, `docs/state.md` says an
  adversary could:

  > force the signer to use the larger and more expensive stateless component, or in the case of UXMSS, force the signer to create a larger-than-expected stateful signature.

  Quoted from `SHRINCS/shrincs-bip` at commit `4a01ad55578d83931ffa4b29f6a8931691725a12`, `docs/state.md` lines `168–168`, https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/docs/state.md. Licensed as stated in that document: no license stated. Not copied into this repository.

  It calls this a denial of service (L168). There the adversary needs write access to a store (L165-167). Here the
  PSBT is enough.

## Strongest counterarguments

**1. The spec says signing requests can exhaust any finite budget.**

> An attacker who can request signatures can in principle exhaust any finite signature budget, but a smaller budget makes such an attack more practical.

Quoted from `SHRINCS/shrincs-bip` at commit `4a01ad55578d83931ffa4b29f6a8931691725a12`, `SHRINCS.md` lines `198–198`, https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md. Licensed as stated in that document: `CC0-1.0 OR MIT`. Not copied into this repository.

The sentence is part of the reason the 2^40 stateless budget is not made smaller. L201 says manual approval or rate
limiting makes exhausting 2^40 impractical. The passage gives no defence for a stateful budget of depth + 1. Still,
read that way, a signer that signs whatever PSBT it is handed has accepted the risk. A signer that signs hostile
PSBTs without review also has worse problems than lost counters: the same code would sign a PSBT that spends real
coins to the attacker.

**2. The budget can be spent over several calls anyway.** The signer's doc says each modified transaction consumes
a new counter (`signer.rs` L120-123), and nothing limits counters across calls. A party that can submit PSBTs can
spend a 17-signature budget over 17 calls on one real coin, even if every prevout were checked. On that view the
missing check adds only the one-call form that needs no coin.

**3. Exhaustion in one call is tested behaviour.** `tests/shrincs.rs` L339-405 signs one PSBT with several inputs and
asserts that a depth-2 key ends `Exhausted`. So one call may use up a key by design.

**4. The crate is marked experimental.** Both modules say not to use them with real funds (`src/shrincs/mod.rs` L13;
`src/p2mr/mod.rs` L19).

What remains after these:

- The sentence at L198 is general, and it says a smaller budget makes the attack more practical. The passage around
  it (L197-201) discusses the 2^40 stateless budget. A UXMSS stateful budget is depth + 1 signatures (L2241): 17 in
  both examples.
- In the tested case the PSBT is the wallet's own, so the counters used in that call are bounded by the wallet's
  real unspent outputs. A hostile PSBT has no such bound in one call: its inputs and prevouts are free. It needs
  no coin and one approval. The several-call path needs a real coin and one approval per call.
- Approval is coarse. `sign_psbt_input` is public (`signer.rs` L288), so a caller can approve input by input for
  P2TR. There is no approval per leaf or per counter, and `sign_pqc` has no per-input form. `sign_psbt` returns the
  list of signatures only after it has made them (L271-285).

## Not claimed

- **No counter reuse, no forgery.** Each counter is stored as consumed before its signature is made (`signer.rs`
  L239-241, L254-268).
- **Coins are not claimed.** The signatures here commit to prevouts the PSBT author made up. A PSBT with real prevouts
  and an output to the attacker is blind signing. It is a wider problem and is not part of this finding.
- **No claim that `SHRINCS.md` L2995 is breached.** Each increment is made by the signer for a signature it produced,
  which is the update L2992-2993 specify.
- **The shipped examples do not sign a PSBT from another party.** `examples/shrincs.rs` signs over coins faked in the
  same process (L59-89). `examples/p2mr_signet.rs` builds its PSBT from the outputs its Electrum server reports
  (L254-256, L273-296). Whether a hostile server could make it sign made-up inputs was not checked.
- **Large balanced trees.** A hostile PSBT spends one counter per pair on any key. Exhausting a large BXMSS tree in one
  call is not claimed: a balanced tree of depth `d` has `2^d` compact signatures (`lib.rs` L209), so the PSBT would
  need that many pairs.
- **CPU cost.** After exhaustion the same call keeps signing the remaining pairs statelessly (`signer.rs` L254-268). No
  claim is made about that cost.
- **No claim against the node, either `0xc2` rule set, or the CHECKSIGMUX draft.**

## What would falsify this

A check at the pin that ties each input's prevout to something the PSBT author does not control (a UTXO set, a
descriptor plus outpoint list, or a caller callback) before any counter is reserved. Or a bound on pairs per call in
`sign_psbt`, `sign_psbt_input` or `sign_pqc`, which would remove the one-call form.

## Method

Reading at the pins. Nothing was built or run.

Three models took part, as the agent block declares.

- **claude-opus-5-5** (primary) ran the search over the wallet, claimed the lease and wrote the first draft of this
  record.
- **claude-sonnet-5-5** (subagents, read-only) wrote the candidate note, checked it against the source in a second
  pass, and checked the citations of the first draft in a third pass.
- **claude-mythos-5-2** did the final read. It read the signer, sighash, state store, P2MR signer and commitment
  check at the pins again, the cited spec lines and the text of the lead, and rewrote parts of the text.

What was overruled or corrected:

- The candidate said the loop stops when the key is exhausted. The second pass showed that it goes on and signs the
  remaining pairs statelessly (`state.rs` L159-162; `signer.rs` L258-268). The record follows the second pass.
- The first draft read `docs/state.md` L183 as a case the guide plans for. That line says such a reuse has no
  meaningful economic consequence. The point was removed, and the Fresh Addresses advice (L179-186) is now cited for
  what it says.
- The first draft said the signer offers no point at which to approve a signature. `sign_psbt_input` is public, so
  the statement was narrowed.
- The first draft cited the 999-key limit of a `multi_mux` leaf. That limit is about keys per leaf and adds no
  counters. It was removed.
- The many-input test (`tests/shrincs.rs` L339-405) was missing from the counterarguments. It was added.
- A last check of this text was run before filing: claude-sonnet-5-5 on every citation, and claude-opus-5-5 trying
  to refute the claim. They reported that counters are spent per distinct leaf script and not per control block,
  that the budget can also be spent over several calls (`signer.rs` L120-123), that the doc comment was read more
  broadly than it says, that `SHRINCS.md` L197-201 is about the stateless budget, and that the examples were
  described too favourably. I checked each point against the source, agreed with all of them, and changed the
  text. The attempt to refute did not overturn the mechanism.

## Suggested fix

1. **Plan, then reserve.** Collect every (input, leaf) pair and check every input first. Reserve counters only after
   that. Expose the planned count, so that a caller or a user can approve it.
2. **Cap counters per call.** Give the signer a limit on the counters one call may reserve, set by the caller, and
   refuse a PSBT that asks for more instead of falling back. Signing at most one leaf per input would remove the
   many-leaves variant only.
3. **Let the caller confirm prevouts.** Take the expected outpoints and outputs from the wallet's unspent set, or from
   a callback, instead of trusting `witness_utxo`. A script check against the descriptor alone is not enough, because
   the SHRINCS key is the same at every address.
4. **Add a regression test** next to `tests/shrincs.rs` L493-528: a PSBT whose author built committing prevouts for
   many inputs must not spend more counters than the cap. Add the same for `sign_pqc`.
5. **Document the trust.** Say in the `ShrincsSigner` and `sign_pqc` docs that they trust the PSBT's prevouts.

Fixes 2 and 3 bound the loss per call. They do not stop a party that can submit many PSBTs. The spec leaves that to
approval or rate limiting.

## Prior art

- **The lead** LEAD-auto-COV-LSE-000359-1, raised in COV-LSE-000359: it states the mechanism in two sentences and asks
  the two questions answered above. This record confirms the mechanism at the pins, shows what the PSBT author
  needs, counts the pairs, and gives the limits. I read the lead's text. I did not read COV-LSE-000359.
- **Searched** (main at `a3531fd`): the titles and summaries of the 19 published findings and the 10 graveyard
  records, the CON-prior-art-* nodes and the titles of the open pull requests. None has this root cause.
- `FND-000160` (same wallet pin): the p2mr_signet example stores counters beside the seeds. That is about storage, not
  about which PSBTs consume counters.
- `FND-000010`: the replication advice in `docs/state.md`. Spec text, not signer code.
- `FND-000018`: no rule for deriving per-address keys. It bears only on the point that one key serves every address.
- `GRV-000005`: the signer falls back to stateless signing on missing or exhausted state. That fallback is why this
  loss is a size cost and not an error.
- `GRV-000002`: restore behaviour of the same signer.
- `GRV-000009`: the node runs `0xc2` only under P2MR.
- `TASK-000407` (open): an area review of the same file. I read no coverage note.
- **Upstream**, searched on 2026-12-12: `shrincsnet/bdk-dev` issues (dependency advisories only),
  `shrincsnet/rust-miniscript-dev` (no issues), and `SHRINCS/shrincs-bip` issues for PSBT, exhaustion, budget and
  witness_utxo. Nothing on this. `SHRINCS/shrincs-bip` issue 162 (open) is about re-issuing a signature after an
  interruption, a different case.
