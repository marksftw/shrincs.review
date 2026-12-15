---
id: "COD-net-miniscript-mr-text"
type: "code-location"
title: "P2MR descriptor text and checksum handling"
summary: "Mr parses the outer descriptor and delegates binary branches to MrTree and leaf text to MrLeaf. The formatter writes nested braces and supports both checksummed and alternate display."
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
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "737-757"
    symbol: "MrLeaf"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L737-L757"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "812-834"
    symbol: "MrTree"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L812-L834"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "914-928"
    symbol: "new"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L914-L928"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "1073-1115"
    symbol: "verify_checksum"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1073-L1115"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "1249-1271"
    symbol: "descriptor"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1249-L1271"
links:
  - type: "part-of"
    target: "IMP-net-miniscript"
  - type: "cites"
    target: "PIN-R1-net-miniscript"
---

# P2MR descriptor text and checksum handling

The string entry point checks the checksum and characters, strips the mr wrapper
and requires the brace parser to consume the entire interior. The expression entry
point expects one argument. Both routes pass the parsed tree through Mr::new,
which checks for a nonzero height within the depth limit.

MrTree treats a named terminal as leaf text and an unnamed pair as two ordered
children. Display writes the children in that order. MrLeaf distinguishes the
single-key and threshold forms, and the outer formatter adds a checksum unless
the caller requests alternate display.

The descriptor test compares alternate output to its original string, parses
the normal display back to the same descriptor and checks depths of 1, 2 and 2.
These assertions describe the library's descriptor syntax. The review graph
has no SPC section for this P2MR grammar.
