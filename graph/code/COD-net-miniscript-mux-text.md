---
id: "COD-net-miniscript-mux-text"
type: "code-location"
title: "Mux leaf text and script round trips"
summary: "MuxLeaf parses single and threshold expressions and formats keys in stored order. Its round-trip test checks two single-key forms and three thresholds over a mixed list."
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
    path: "src/descriptor/mux.rs"
    blob: "30c328b506f74a5de3cf6f6a0468747a2bf729ad"
    lines: "489-545"
    symbol: "MuxLeaf"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L489-L545"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mux.rs"
    blob: "30c328b506f74a5de3cf6f6a0468747a2bf729ad"
    lines: "585-617"
    symbol: "leaf_string_round_trip_and_script"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L585-L617"
links:
  - type: "part-of"
    target: "IMP-net-miniscript"
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
  - type: "cites"
    target: "SPC-checksigmux-bip340"
---

# Mux leaf text and script round trips

The text parser first builds an expression tree. The single-key form takes one
argument. The threshold form parses a number and passes the remaining keys in
order to the multi constructor. A wrapped SHRINCS key takes one terminal.
Other terminals go through the generic key parser for the Schnorr variant.

Display selects the form from the optional threshold and iterates the stored
keys. The test checks equality of the displayed text and the input for each
single-key variant and for thresholds one through three over the same three
keys. It also compares each encoded script's length with the size estimate
and parses the script back to the original leaf.

The spec links identify the 0xc2 leaf and BIP 340 scheme used by the examples.
The descriptor spelling belongs to this library.
