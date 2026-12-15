---
id: "COD-net-miniscript-psbt-origins"
type: "code-location"
title: "BIP 340 key origins in mux leaves"
summary: "The descriptor updater records BIP 340 key origins for mux leaves without appending their leaf hashes. The Taproot finalizer indexes origin keys across inputs for raw public key hash substitution."
authors: [2414177]
agent:
  tool: "Buzz"
  model: "GPT-6"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/mod.rs"
    blob: "9f57a3dc1693fd8447c52ba7198b9eb49b76bd27"
    lines: "1115-1133"
    symbol: "update_item_with_descriptor_helper"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1115-L1133"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/mod.rs"
    blob: "9f57a3dc1693fd8447c52ba7198b9eb49b76bd27"
    lines: "1153-1206"
    symbol: "update_item_with_descriptor_helper"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1153-L1206"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/finalizer.rs"
    blob: "09a92efde269cf0e2e97b9d30bd95602b57f3bac"
    lines: "35-53"
    symbol: "construct_tap_witness"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L35-L53"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/finalizer.rs"
    blob: "09a92efde269cf0e2e97b9d30bd95602b57f3bac"
    lines: "85-97"
    symbol: "construct_tap_witness"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L85-L97"
links:
  - type: "part-of"
    target: "IMP-net-miniscript"
  - type: "cites"
    target: "SPC-checksigmux-bip340"
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
---

# BIP 340 key origins in mux leaves

The updater first sets the internal key's origin with an empty hash list. For each paired
mux key it derives the path and inserts a fingerprint and path under the x-only key if
the entry is absent. It then skips the ordinary Miniscript hash update. The source
comments tie this choice to the different signing key version for a 0xc2 leaf.

An empty list is not guaranteed. A key shared with an ordinary Miniscript leaf can
carry that leaf's hash in either traversal order. The mux branch preserves an existing
entry, and the ordinary branch can append to one. The updater sorts and deduplicates
the lists after traversal.

The finalizer collects keys from every input's `tap_key_origins` to build a Schnorr
public key hash lookup. That step reads map keys independently of their hash lists.
The ordinary tapscript parser uses the lookup to substitute raw public key hashes.
The BIP 340 link identifies the scheme in the mux branch. PSBT metadata policy is
local to this implementation.
