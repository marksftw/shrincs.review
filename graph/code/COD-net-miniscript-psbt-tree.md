---
id: "COD-net-miniscript-psbt-tree"
type: "code-location"
title: "Versioned Taproot leaves in PSBT inputs and outputs"
summary: "The same descriptor traversal writes scripts keyed by control block on inputs and builds a versioned tree for outputs. The finalizer reads the input script map to select the mux parser for version 0xc2."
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
    lines: "792-828"
    symbol: "update_input_with_descriptor; update_output_with_descriptor"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L792-L828"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/mod.rs"
    blob: "9f57a3dc1693fd8447c52ba7198b9eb49b76bd27"
    lines: "1017-1092"
    symbol: "PsbtFields"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1017-L1092"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/mod.rs"
    blob: "9f57a3dc1693fd8447c52ba7198b9eb49b76bd27"
    lines: "1094-1151"
    symbol: "update_item_with_descriptor_helper"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1094-L1151"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/mod.rs"
    blob: "9f57a3dc1693fd8447c52ba7198b9eb49b76bd27"
    lines: "1208-1218"
    symbol: "update_item_with_descriptor_helper"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1208-L1218"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/mod.rs"
    blob: "9f57a3dc1693fd8447c52ba7198b9eb49b76bd27"
    lines: "298-302"
    symbol: "lookup_tap_control_block_map"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L298-L302"
  - pin: "PIN-R1-net-miniscript"
    path: "src/psbt/finalizer.rs"
    blob: "09a92efde269cf0e2e97b9d30bd95602b57f3bac"
    lines: "54-86"
    symbol: "construct_tap_witness"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L54-L86"
links:
  - type: "part-of"
    target: "IMP-net-miniscript"
  - type: "implements"
    target: "SPC-checksigmux-0xc2"
    note: "Taproot mux leaf version dispatch only"
---

# Versioned Taproot leaves in PSBT inputs and outputs

The checked input and output updates pass their expected scripts to the shared
helper. For a Taproot descriptor the helper compares the derived script before
writing fields. Both item types receive the internal key. Only the input exposes
a writable Merkle root and script map.

Each derived script travels with its leaf version. The helper uses both for the
leaf hash and adds the pair at the descriptor depth to the tree builder. For an
input it looks up the control block for that pair and stores the pair under the
block in `tap_scripts`. For an output with a descriptor tree it converts the
builder to `tap_tree`.

After trying a key spend, the finalizer reads the selected input's script map.
The stored version selects the mux parser for 0xc2. This is the Taproot dispatch
described by the spec link. The input and output storage choices are local to
the library.
