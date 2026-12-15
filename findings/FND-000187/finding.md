---
id: "FND-000187"
type: "finding"
title: "The node's 0xc2 leaf lets a script copy and hash a 6000-byte element with no validation-weight charge: 10.4 times tapscript's hashing work per weight unit"
summary: "At the node pin, a P2MR 0xc2 leaf can copy and hash one 6000-byte element as often as weight allows: no hash cache, no validation-weight charge, no policy cap. That is 10.4 times tapscript's hashing per weight unit. A spend that ends false is rejected after the work, and its fee is never collected."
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
      role: "final read, timing run, rewrite of the text"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "256-262"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L256-L262"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "286-295"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L286-L295"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "325-335"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L325-L335"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "28-28"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L28-L28"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "48-61"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L48-L61"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "377-386"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L377-L386"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "414-431"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L414-L431"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "502-513"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L502-L513"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "541-569"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L541-L569"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "717-733"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L717-L733"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "767-779"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L767-L779"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "880-889"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L880-L889"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "908-916"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L908-L916"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "1136-1160"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L1136-L1160"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2093-2104"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2093-L2104"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2262-2284"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2262-L2284"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2430-2443"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2430-L2443"
  - pin: "PIN-R1-net-node"
    path: "src/script/solver.cpp"
    blob: "2fa9f5d7dc0cdf23cebe77a416159173ddc718ef"
    lines: "168-173"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/solver.cpp#L168-L173"
  - pin: "PIN-R1-net-node"
    path: "src/script/sigcache.cpp"
    blob: "6319a2b97e14b7704b5197384759b321e2e286c3"
    lines: "112-130"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/sigcache.cpp#L112-L130"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "107-115"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L107-L115"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "234-240"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L234-L240"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "308-363"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L308-L363"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "38-70"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L38-L70"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "104-145"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L104-L145"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "405-440"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L405-L440"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "804-807"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L804-L807"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "894-904"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L894-L904"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "944-946"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L944-L946"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "1130-1190"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1130-L1190"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "1386-1390"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1386-L1390"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2070-2133"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2070-L2133"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2606-2609"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2606-L2609"
  - pin: "PIN-R1-net-node"
    path: "src/consensus/params.h"
    blob: "2ef4a7cfca90de08e21ca1e8d2de9c5583b8f07a"
    lines: "114-116"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/consensus/params.h#L114-L116"
  - pin: "PIN-R1-net-node"
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "100-101"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L100-L101"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "138-140"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L138-L140"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "285-295"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L285-L295"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "300-319"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L300-L319"
  - pin: "PIN-R1-csm"
    path: "leaf-version-0xc2.mediawiki"
    blob: "701b3eb5335dc2b1be1ab1397e676b8cb4a7bc3aa54e2603c859f1963c4a8ebb"
    lines: "45-47"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L45-L47"
  - pin: "PIN-R1-csm"
    path: "leaf-version-0xc2.mediawiki"
    blob: "701b3eb5335dc2b1be1ab1397e676b8cb4a7bc3aa54e2603c859f1963c4a8ebb"
    lines: "164-168"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L164-L168"
  - pin: "PIN-R1-csm"
    path: "leaf-version-0xc2.mediawiki"
    blob: "701b3eb5335dc2b1be1ab1397e676b8cb4a7bc3aa54e2603c859f1963c4a8ebb"
    lines: "207-237"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L207-L237"
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "296-296"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L296-L296"
links:
  - type: "about"
    target: "PIN-R1-net-node"
  - type: "about"
    target: "COD-net-node-p2mr-witness"
  - type: "about"
    target: "COD-net-node-p2mr-checksig"
  - type: "about"
    target: "SPC-checksigmux-0xc2"
  - type: "about"
    target: "PIN-R1-csm"
  - type: "cites"
    target: "FND-000006"
finding_type: "sec"
claim: "Under the condition that a P2MR output has a script tree of depth one or more with a leaf of version 0xc2 (the node's PQC leaf), its spender can make the node at d8b78453 copy and hash one 6000-byte element as often as the transaction weight allows. Each OP_DUP OP_SHA256 OP_DROP step is 3 witness bytes and takes 94 SHA-256 compressions. Under tapscript's 520-byte limit the same step takes 9. That is 10.4 times tapscript's hashing work per weight unit. The node hashes every time (src/script/interpreter.cpp L1136-1160). It charges validation weight only for signature checks (L414-431). Among P2MR leaf versions, its policy caps stack item size only in the 0xc4 leaf (src/policy/policy.cpp L335-339). A 400,000-weight spend with this loop passes the standardness checks that run before scripts (src/script/solver.cpp L170-172; src/validation.cpp L806, L894-904) and carries about 12.3 million compressions. If the script ends false, the node runs it in full, rejects it as TX_NOT_STANDARD, collects no fee and does not penalise the peer (src/validation.cpp L1130-1157, L2121-2129). This is contrary to the safety argument of the CHECKSIGMUX draft, which raises the limit to 6000 bytes on the strength of hash caching and copy-on-write stacks (leaf-version-0xc2.mediawiki L229, L237). The node adopts the limit (doc/p2mr-pqc.md L293-295) and has neither. By the figures in the node's own document, the loop costs about as much per weight unit as the P-521 checks that the document lists as a limit (L309-314). The document does not list the hashing path."
targets: ["PIN-R1-net-node", "COD-net-node-p2mr-witness", "COD-net-node-p2mr-checksig", "SPC-checksigmux-0xc2"]
claimed_severity: "medium"
severity_argument: "Rows relied on (policy/severity.yaml): medium, 'A measurable loss of security margin that keeps the property intact', and the in-launch-scope item checksigmux, 'CHECKSIGMUX (0xc2) integration: worst-case SHA-256 compressions on invalid witnesses', whose range is medium to critical. The margin is the bound on validation work per weight unit. Against tapscript's hashing bound, the node's 0xc2 leaf allows 10.4 times the hashing work per weight unit. A spend that uses it and ends false passes the standardness checks that run before scripts, is rejected as TX_NOT_STANDARD after its script has run, and earns no penalty. The fee it declares is never collected. Timed on one laptop core, the SHA-256 hashing of one such transaction took 6.7 to 12.1 s, against 0.7 to 1.8 s with 520-byte elements (evidence/timing.txt). Not high: no unforgeability or key-secrecy property fails, there is no consensus split, and the cost is CPU time on validating nodes. Counterarguments. First, the node already exceeds tapscript's bound through signature checks. Its document says a P-521 check is about 30 times a Schnorr check and that the weight rule ignores this (doc/p2mr-pqc.md L309-314). By that document's figures the hashing loop costs about as much per weight unit as P-521 checks, and in a block repeated stateless SHRINCS checks cost more (see Compared with the node's signature costs). So the loss of margin beyond what the node documents is small. What is new is a path the document does not list, which needs no signing work. Second, the draft names this hazard and treats its measures as implementation work. Third, the P2MR rules are off by default, are switched on with a test option that mainnet refuses, and the network is a signet. Fourth, the node's document says the code is not reviewed (L302-305), and its newer branch head records that 0xc2 can still copy its 6000-byte elements. A reviewer who weighs those points could rate this low (defence in depth). I claim medium because this node is the deployed 0xc2 integration under review, the scope row names this class with medium as its floor, and the draft's own argument says the 6000-byte limit needs the two measures."
assumptions:
  - "The P2MR rules are active on the network the node runs (SCRIPT_VERIFY_P2MR in the block flags, src/validation.cpp L1140). At the pin the activation height comes from a start-up option (src/kernel/chainparams.cpp L100-101); src/consensus/params.h L114-116 sets no height by default, and the node refuses the option on mainnet (src/init.cpp L1185-1188). That SHRINCSNET runs this node with the rules active is taken from the baseline record PIN-R1-net-node, not from code."
  - "The attacker holds one funded P2MR output whose tree has two or more leaves, one of them a 0xc2 leaf with the hashing loop. A one-leaf tree is not executed (src/script/interpreter.cpp L2270-2277). For the no-fee variant the output must hold enough to declare the minimum relay fee, about 10,000 sat."
  - "The 6000-byte element is a witness stack item, not a push inside the leaf script, and the leaf ends false whatever that item holds. Then any change to the item gives a new wtxid and leaves the output unspent."
  - "The timings come from one laptop without SHA-NI, under other load. They show scale and ratio. They are not a figure for other hardware."
evidence: "Code reading at the pin, arithmetic, and one timing harness. The node was not built or run, no transaction was made, and no network was used (test_network: none). Element size: src/script/interpreter.h L295; src/script/interpreter.cpp L383-386, L547, L561-562, L2093-2097. Hashing: L1136-1160, each hash opcode hashes the whole top element. The interpreter files hold no cache of hash-opcode results; the caches there are SigHashCache (src/script/interpreter.h L325-335) and the precomputed transaction data. The signature cache is in src/script/sigcache.cpp (L112-130 for SHRINCS and P-521) and holds no hash-opcode result. Copies: src/script/interpreter.cpp L28, L908-916. Weight: L424-431 is the only debit on the 0xc2 path, reached through L502-513; the budget is set at L2281; witness v2 checks are not counted as sigops (L2430-2443). Limits that do not apply: L541-543 and L564-569. Policy: src/policy/policy.cpp L107-115, L234-240 and L321-341; src/policy/policy.h L38; src/script/solver.cpp L170-172. Mempool: src/validation.cpp L806, L894-904, L946, L1130-1157, L1186, L2121-2131. Block validation does not store signature-cache entries (src/validation.cpp L2608). The node document's own cost figures: doc/p2mr-pqc.md L286, L309-314; SHRINCS.md L296 at R1 for the compressions of a stateless check. Files outside the pin's path list, read at the same commit (path, blob, lines): src/script/script.h 08cd18f2a27ea968a9db49b50743c46b74eb5e30 L29; src/consensus/consensus.h 96195e28193edffb26d0b036679f7ade74e2d529 L15; src/net_processing.cpp 76f352f60a5f509f9ef0d288d16ebf9d71a12fcd L3377-3402; src/node/txdownloadman_impl.cpp fe3f7a882a3fee06a0fead8954e050f379dab1a1 L470-473 and L484-487; src/crypto/sha256.cpp 54bd9a59f9ef06fc5593708310c6bdbb8d4d3182 L613-631 and L725-731; src/crypto/sha1.cpp 6dce204c894e95dd1b9b050f9930fd423a688b9f L46 and L180-186; src/crypto/ripemd160.cpp 1347bbb12d8edac65544f86a9902f7ae435033c2 L54 and L273-279; src/hash.h eabcf18bc890146fac97c0ba35955b1d68301a08 L32-44 and L57-69; src/init.cpp f3b9ea1780440bab2f5b00340681b0da5ba52643 L1185-1188. Timing: evidence/timing.txt and evidence/bench.cpp. The node's own src/crypto hash files at the pin, unchanged, were compiled and timed in a container with no network. The arithmetic is in the body."
finder_confidence: 0.8
prior_art: "Checked on main at a3531fd: findings/FND-*/finding.md (19 records), graveyard/GRV-*.md (10 records), the CON-prior-art-* nodes and the titles of the open pull requests. None covers hashing opcodes or element size on the node. FND-000006 covers repeated signature checks under a scheme-chosen sigops cost in the draft; its arithmetic is applied to the node's rule in the body. GRV-000006 and GRV-000009 are background. The open tasks TASK-000396 and TASK-000397 cover nearby lines, and TASK-000455 and TASK-000456 cover the same node; I did not read any coverage note. The node's own document lists the P-521 verification cost as a limit (doc/p2mr-pqc.md L309-314) and does not list hashing. The CHECKSIGMUX draft at the pin names the attack (L207-237). Upstream, read on 2026-12-12: `SHRINCS/shrincs-bip` issue 3 (open) discusses the raise, the same three measures and block-level timings of OP_IFDUP and OP_VERIFY loops; `pqc-workgroup/CHECKSIGMUX` issue 4 (CastToBool scans) and issue 5 (pushes over 520 bytes) are open; `bitcoin/bitcoin` pull request 36721 (open, draft) stores stack elements as reference-counted objects. All of these are at draft or Bitcoin Core level, and none is about this node. `shrincsnet/bitcoin-dev` has no issue on it. At the node's branch head 52785a92 (after the pin) the 0xc2 rules are unchanged, a new 0xc0 path refuses copies of elements over 520 bytes, and doc/p2mr-pqc.md there notes that 0xc2 can still copy its 6000-byte elements."
task: "TASK-000467"
lease: "LSE-000424"
---

# The node's 0xc2 leaf lets a script copy and hash a 6000-byte element with no validation-weight charge: 10.4 times tapscript's hashing work per weight unit

## Which 0xc2

This finding is about the deployed node's leaf version 0xc2: the PQC leaf of P2MR (witness v2) in
`shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`). It is not about the CHECKSIGMUX draft's
0xc2 under P2TR. The node runs 0xc2 only on the P2MR path (`src/script/interpreter.cpp` L2278-2284;
see GRV-000009). The draft (`PIN-R1-csm`) is used only for its stated DoS argument.

## Answer to TASK-000467

**Question (TASK-000467):** is a flat validation weight of 50 per check enough for P-521 and
stateless SHRINCS, or can a block be made slow to validate?

**Answer in part.** For hashing opcodes in the 0xc2 leaf, the validation weight is no bound at all.
It is charged for signature checks alone, and in this leaf hashing opcodes can work on 6000-byte
elements. A relayed transaction, and a block, can be made slow that way. The rest of this record
is about that. For P-521 and stateless SHRINCS checks this record gives no answer of its own. It
only sets the hashing cost beside the figures the node's document gives for them (see Compared
with the node's signature costs, and Not claimed).

## Claim

The node raises the element limit to 6000 bytes in its 0xc2 leaf. It has neither of the two
measures on which the CHECKSIGMUX draft rests the raise: a hash cache and copy-on-write stack
elements. A script can copy and hash one 6000-byte element over and over. Each repeat is 3 bytes
of witness and takes 94 SHA-256 compressions. Under tapscript's 520-byte limit the same repeat
takes 9. The spend passes the standardness checks that run before scripts: a 32-byte witness v2
program is a known output type (`src/script/solver.cpp` L170-172), and the checks at
`src/validation.cpp` L806 and L894-904 and `src/policy/policy.cpp` L321-341 do not refuse a
6000-byte item in a 0xc2 spend. If it ends false, the node does all the work and then rejects it
as `TX_NOT_STANDARD`, with no fee collected and no penalty for the peer.

## What the node does

| Fact at `d8b78453` | Where |
|:--|:--|
| The 0xc2 leaf allows elements and pushes of up to 6000 bytes (520 elsewhere). | `src/script/interpreter.h` L286, L295; `src/script/script.h` L29; `src/script/interpreter.cpp` L383-386, L547, L561-562, L2093-2097 |
| The largest 0xc2 signature is 5974 bytes. | `doc/p2mr-pqc.md` L138-140 |
| `OP_RIPEMD160`, `OP_SHA1`, `OP_SHA256`, `OP_HASH160` and `OP_HASH256` hash the whole top element each time. No cache of results is consulted. | `src/script/interpreter.cpp` L1136-1160 |
| `OP_DUP` copies the element bytes. Elements are plain byte vectors, not shared. | `src/script/interpreter.cpp` L28, L908-916 |
| Validation weight is debited only by signature checks. On the 0xc2 path that is `EvalChecksigP2MR`. | `src/script/interpreter.cpp` L414-431, L502-513 |
| The script-size cap and the 201-opcode cap apply only to BASE and WITNESS_V0. | `src/script/interpreter.cpp` L541-543, L564-569 |
| In P2MR spends, policy caps stack items only when the leaf version is 0xc4 (control byte 0xc5). A 6000-byte item in a 0xc2 spend passes. | `src/policy/policy.cpp` L321-341; `src/script/interpreter.cpp` L2264 |
| A one-leaf tree is not executed, so the hashing leaf needs a sibling. | `src/script/interpreter.cpp` L2270-2277 |
| The node's design table lists the 6000-byte limit and a validation weight of 50 per signature check. Its Limits section does not mention hashing opcodes or large elements. | `doc/p2mr-pqc.md` L285-286, L300-319 |
| The node says its 0xc2 leaf follows the conventions of the CHECKSIGMUX draft, 6000-byte elements among them. | `doc/p2mr-pqc.md` L293-295 |

## What the draft's argument depends on

The draft raises the limit from 520 to 6000 bytes for initial stack elements and for pushes
(L45, L164-168). Its rationale names repeated copying and hashing of a large element as the attack
(L213, L215, L217). It weighs three measures (L221-225):

1. opcode restrictions: hashing and copy opcodes refuse elements over 520 bytes;
2. a hash cache;
3. pointers or copy-on-write for stack elements.

It does not adopt measure 1. It says measures 2 and 3 together address the CPU and the memory
attack (L229). It uses the figure of 94 compressions itself: in a chain of hashes only the first
one is that large (L231). It then concludes:

> Thus, in possession of viable implementation-level mitigations (which are desirable to implement even before this proposal), we opt to relax the stack element size generally, and permit hashing/duplication opcodes to operate on any stack element up to the new limit of 6000 bytes.

Quoted from `pqc-workgroup/CHECKSIGMUX` at commit `81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6`, `leaf-version-0xc2.mediawiki` lines `237–237`, https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki. Licensed as stated in that document: `BSD-3-Clause`. Not copied into this repository.

The measures are not rules of the draft. They appear only in its rationale. So the node breaks no
normative rule of the draft. It ships the raised limit without the measures the draft's own safety
argument rests on. The node's document does not claim to have them: it says only that the leaf
follows the draft's conventions (`doc/p2mr-pqc.md` L293-295).

## Arithmetic

**Padding.** SHA-256, SHA-1 and RIPEMD-160 in the node pad the same way: one 0x80 byte, zeros, and
an 8-byte length (`src/crypto/sha256.cpp` L725-731, `src/crypto/sha1.cpp` L180-186,
`src/crypto/ripemd160.cpp` L273-279). An n-byte input takes ceil((n + 9) / 64) compressions.

| Element | Compressions per hash |
|:--|:--|
| 6000 bytes (0xc2 limit) | 94 |
| 520 bytes (0xc0 limit) | 9 |
| 80 bytes (standard 0xc0 stack item) | 2 |

`OP_HASH256` adds one more SHA-256 compression (95 for 6000 bytes) and `OP_HASH160` adds one
RIPEMD-160 compression (`src/hash.h` L32-44, L57-69).

**Per weight unit.** Witness bytes weigh 1 unit each. The step `OP_DUP OP_SHA256 OP_DROP` is 3
bytes. In the 0xc2 leaf that is 94 / 3 = 31.3 compressions per weight unit. In 0xc0 it is
9 / 3 = 3.0. The factor is 94 / 9 = 10.44. This step is not the densest shape. After a
one-time `OP_DUP OP_DUP`, a loop of one `OP_3DUP` followed by three hash-and-drop pairs is 7 bytes
for three hashes: 282 / 7 = 40.3 per unit in 0xc2
and 27 / 7 = 3.9 in 0xc0. Denser shapes raise both leaf versions alike, so the factor stays 10.44.
The figures below are for the simple step. They are not a maximum. The copy of 6000 bytes at each
step is extra work that the compression counts leave out.

**Against the 80-byte relay cap.** `src/policy/policy.h` L56 and L58 cap standard P2WSH and 0xc0
witness stack items at 80 bytes. That cap does not bound hashing in 0xc0. It applies to witness
stack items only (`src/policy/policy.cpp` L358-362). A 0xc0 leaf script can still push a 520-byte
element itself (`src/script/interpreter.cpp` L561), and only P2WSH has a standard script-size cap
(`src/policy/policy.cpp` L309-311). So the relay baseline for 0xc0 is also the 520-byte figure.
Measured against 80-byte items alone the factor would be 94 / 2 = 47. That is not the right
baseline, and I do not use it.

**One 0xc2 transaction at the standard weight limit.** One input, one output with a 34-byte script.

| Part | Bytes | Weight |
|:--|:--|:--|
| Outside the witness: version 4, input count 1, input 41, output count 1, output 43, lock time 4 | 94 | 376 |
| Witness marker and flag | 2 | 2 |
| Witness item count | 1 | 1 |
| The 6000-byte item with its 3-byte length | 6,003 | 6,003 |
| Length of the leaf script | 5 | 5 |
| Control block of 33 bytes (1 byte plus one 32-byte node, `src/script/interpreter.h` L256, L261) with its 1-byte length | 34 | 34 |
| Total before the leaf script | | 6,421 |

The standard limit is 400,000 (`src/policy/policy.h` L38; `src/policy/policy.cpp` L107-115). That
leaves 393,579 bytes of script. With a 2-byte tail that makes the script end false (`OP_DROP OP_0`),
131,192 steps fit: 131,192 x 94 = 12,332,048 compressions, about 12.3 million.

**The same under 0xc0.** A P2TR output, a one-leaf tree, a 33-byte control block, and the
520-byte element pushed in the script (523 bytes with its opcode and length). The fixed parts are
418 weight. With the same tail, 133,019 steps fit: 133,019 x 9 = 1,197,171 compressions, about
1.2 million. The factor per transaction is 10.3.

**Per block.** The block limit is 4,000,000 weight (`src/consensus/consensus.h` L15). The ceiling
for this step is 4,000,000 x 94 / 3, about 125 million compressions, against 12 million for 0xc0.
Ten transactions of the kind above come to about 123 million. In a block each input's script is
one unit of work for the script-check threads (queued at `src/validation.cpp` L2119-2120). A block
is not bound by the 400,000 standard weight. On SHRINCSNET, a signet, only the holder of the
signet key can build a block. This loop is not the node's worst case for a block: see the next
section.

## Compared with the node's signature costs

The 10.4 is measured against tapscript's hashing bound. The node already goes beyond tapscript's
bound in another way, and its document says so. This section sets the hashing loop beside that.
The figures in it are derived from the document. They are not measured.

- **The rule.** Every signature check in a P2MR leaf costs 50 units of validation weight, whatever
  the scheme (`doc/p2mr-pqc.md` L286; `src/script/interpreter.cpp` L427). The budget is the witness
  size plus 50 (L2281). Witness v2 checks are not counted as sigops (L2430-2443).
- **P-521.** The document gives about 0.9 ms per P-521 check, some 30 times a Schnorr check. It
  estimates 15 to 20 s of CPU for a block of about 20,000 of them, and says the weight rule does
  not account for the difference (L309-314). That is about 4.5 microseconds per weight unit
  (20,000 x 0.9 ms over 4,000,000 units).
- **This loop on the same scale.** The document gives about 0.6 ms for a stateless SHRINCS check
  with the portable SHA-256 (L312-313). Such a check is at most 2,792 compressions (`SHRINCS.md`
  L296 at R1), so a compression takes about 0.2 microseconds there. At 31.3 compressions per
  weight unit the loop costs about 6.7 microseconds per weight unit, and a full block of it about
  27 s. By the document's own figures the hashing loop costs about as much per weight unit as
  P-521 checks. It does not cost ten times more.
- **Repeated SHRINCS checks in a block.** Block validation reads the signature cache but does not
  store into it (`src/validation.cpp` L2608). In a block that was never relayed, a script can
  check one stateless SHRINCS signature again and again at 50 units each: up to 2,792 compressions
  per 50 units, about 56 per unit. That is more than this loop's 31.3. FND-000006 makes this
  argument for the draft. So this loop is not the node's worst case for a block.
- **Relayed transactions.** In mempool acceptance the signature cache stores each check
  (`src/validation.cpp` L1147; `src/script/sigcache.cpp` L112-130), so a repeated check of one
  signature is cheap there. Hash opcodes have no cache. For a relayed transaction the loop
  competes only with distinct signatures. By the figures above it costs about the same per weight
  unit as distinct P-521 signatures, and the sender does no signing work.

What this leaves of the finding:

- Against tapscript the loss of margin is 10.4 times. Beyond what the node already documents for
  signatures, the loss is small.
- The node's document lists the P-521 cost as a limit and gives a figure for it. It does not list
  hashing of large elements.
- The draft that the leaf follows says the 6000-byte limit is safe together with two measures. The
  node has neither.

## Timing

I timed the node's own hash code on the two element sizes. The harness copies the element and
hashes the copy, once per step, for the number of steps one transaction at the standard weight
limit holds. It is in
`evidence/bench.cpp`, and the method, machine and raw output are in `evidence/timing.txt`. The
node's `src/crypto` files were used unchanged. The node itself was not built or run.

Seconds for the hashing of one such transaction, seven repetitions on one laptop core: two from a
first run with 0.06% more steps, and five from the run that `evidence/bench.cpp` reproduces (see
`evidence/timing.txt`). The CPU has no SHA-NI and the laptop was running other jobs, so the spread
is wide.

| Hash | 6000-byte element: fastest, median, slowest | 520-byte element: fastest, median, slowest | Ratio of medians |
|:--|:--|:--|:--|
| SHA-256 | 6.7, 9.7, 12.1 | 0.73, 1.05, 1.82 | 9.2 |
| RIPEMD-160 | 5.3, 7.6, 10.4 | 0.48, 0.77, 1.07 | 9.9 |
| SHA-1 | 4.2, 6.0, 8.6 | 0.38, 0.58, 0.95 | 10.4 |

The ratios of medians, 9.2 to 10.4, are close to the 10.3 that the compression counts predict. The absolute times are for
this machine only. A CPU with SHA-NI runs SHA-256 several times faster. The node's SHA-1 and
RIPEMD-160 code has one portable transform each (`src/crypto/sha1.cpp` L46,
`src/crypto/ripemd160.cpp` L54) and no hardware selection like the one for SHA-256
(`src/crypto/sha256.cpp` L613-631), so those two rows should change least. The draft itself names
the lack of hardware support as the reason `OP_RIPEMD160` is slow (L217).

Interpreter overhead is not in these figures, so they are a lower bound for running the script.
I did not time a block. By the same rates, the work of ten such transactions is 40 to 120 s of
single-core hashing on this loaded laptop, shared across the script-check threads. That is an
extrapolation, not a measurement. The figures in the node's document point to a machine several
times faster (see the section above).

## Two variants

**No fee.** The leaf ends false whatever the witness item holds, for example with `OP_DROP OP_0`.

1. The node first runs the cheap checks, including the fee rate (`src/validation.cpp` L946). The
   transaction must declare a fee that meets the minimum relay rate, 100 sat per 1,000 virtual
   bytes (`src/policy/policy.h` L70): at least 10,000 sat for 100,000 virtual bytes. The fee is
   declared. It is never collected, because the transaction is never mined.
2. Then the node runs the script in `PolicyScriptChecks` while it holds `cs_main` and the mempool
   lock (`src/validation.cpp` L1130-1157, L1386-1388): about 12.3 million compressions.
3. The script fails at the final check (`src/script/interpreter.cpp` L2102-2104). The mempool flags
   include non-mandatory flags (`src/validation.cpp` L1140; `src/policy/policy.h` L118-145), so
   the result is `TX_NOT_STANDARD` (`src/validation.cpp` L2128-2129). The comment at L2122-2127
   says transaction failures never trigger disconnections or bans.
4. `ProcessInvalidTx` does not call `Misbehaving` (`src/net_processing.cpp` L3377-3402). Only the
   wtxid goes into the reject filter (`src/node/txdownloadman_impl.cpp` L470-473). In this branch
   the txid is added only for `TX_INPUTS_NOT_STANDARD` (L484-487).
5. Changing one byte of the 6000-byte item gives a new wtxid. The output is still unspent. The
   attacker can send the next one.

What the attacker needs is one funded two-leaf P2MR output of about 10,000 sat and about 400 kB of
upload per attempt (399,717 bytes on the wire; the 100,000 virtual bytes are what the fee rate is
charged on). Steps 3 to 5 are how this code base treats any transaction whose script fails.
I take them as background. What this leaf adds is the amount of work behind each such transaction.
A rejected transaction is not passed on, so the attacker sends it to each target node.

**Fee paid.** The leaf leaves the 6000-byte item on the stack. That is true unless every byte is
zero, or every byte but the last is zero and the last is 0x80 (`src/script/interpreter.cpp` L48-61,
L2104). The transaction pays its fee and is relayed. Each node runs the script twice while
accepting it, once with policy flags and once with block flags (`src/validation.cpp` L1147 and
L1186): about 24.7 million compressions per node. The first run does not store its result in the
script cache (the `false` argument at L1147). The second run does (L405-440). When the transaction
is mined, nodes that stored the result skip it (L2091-2093), and nodes that did not see it run it
once more.

## Related, not the main claim: CastToBool

`OP_VERIFY` and `OP_IFDUP` call `CastToBool`, which scans the element byte by byte
(`src/script/interpreter.cpp` L48-61, L767-779, L880-889). The node applies MINIMALIF only to
`OP_IF` and `OP_NOTIF` (L726-733), which is what the draft keeps (L47). So one 1-byte `OP_IFDUP`
on an all-zero 6000-byte element copies it (L885) and scans all 6000 bytes, against 520 in 0xc0.
This path is the subject of `pqc-workgroup/CHECKSIGMUX` issue 4 and of a comment in
`SHRINCS/shrincs-bip` issue 3, both with their own timings. A hash cache would not help here. I
mention it because the node has no bound for it either. I did not measure it.

## The node's newer branch head

The pin is `d8b78453`. On 2026-12-12 the same branch was eight commits further, at `52785a92`.
I read that head only to see whether this finding still holds there.

- The 0xc2 rules are the same: the 6000-byte limit, the hash opcodes and the policy check are
  unchanged for the PQC leaf.
- The head adds signature opcodes for 0xc0 leaves. There an element over 520 bytes may sit on the
  stack, but the copy opcodes fail on it. That is a form of the draft's measure 1.
- The head's `doc/p2mr-pqc.md` notes that the 0xc2 leaf keeps its own rules and can still copy its
  6000-byte elements.

So the node's authors bound large elements in their newer path and record that 0xc2 does not.
Neither the pin nor the head gives a cost for it, a policy cap, or a plan to change it.

## Not claimed

- No forgery, theft or key exposure. No consensus split: every node runs the same rules.
- No timing of a running node, a mempool or a block. The times are for the hash loop alone.
- Not that the draft is wrong. It names the hazard and the measures. The finding is that the node
  adopts the limit without them.
- Not memory use. The draft's 6 MB stack figure (L215) applies, since the node copies on `OP_DUP`,
  but I did not examine it.
- No answer of my own to the signature side of TASK-000467's question: whether 50 per check is
  enough for P-521 and stateless SHRINCS checks. The node's document already says P-521 is slow
  and that the weight rule ignores the difference (`doc/p2mr-pqc.md` L309-314). The comparison
  section only sets those figures beside the hashing loop. FND-000006 covers the draft's side.
- Not that this loop is the node's worst case. In a block, repeated stateless SHRINCS checks cost
  more per weight unit.
- Not mainnet. The P2MR rules are off by default and are switched on with `-testactivationheight`
  (`src/consensus/params.h` L114-116), which the node refuses on mainnet (`src/init.cpp`
  L1185-1188).
- Not 0xc2 under P2TR. The node does not run it there (GRV-000009).
- The fee-free treatment of failed transactions is not new. This finding relies on it and does not
  report it.

## Method

Code reading at the pin, arithmetic, and the timing harness.

Three models took part, as the agent block declares.

- **claude-opus-5-5** (primary) ran the search over the node, claimed the lease and wrote the first
  draft of this record.
- **claude-sonnet-5-5** (subagents, read-only) wrote the candidate note, checked it against the
  source in a second pass, and checked the citations of the first draft in a third pass.
- **claude-mythos-5-2** did the final read. It read each cited line at the pin again, checked the
  arithmetic, repeated the timing run and rewrote parts of the text.

What was overruled:

- The second pass put the relay comparison at about 47 times (94 / 2), from the 80-byte stack-item cap. A
  0xc0 leaf can push 520 bytes itself, so the baseline is 520 bytes and the factor is 10.4.
- The second pass took its account of the draft from a published review under
  `findings/FND-000006/reviews/`. That account is not used here. The draft was read at the pin.
- The first draft said the draft relies on opcode restrictions. It relies on the hash cache and on
  copy-on-write (L229). Opcode restrictions are the measure it does not adopt.
- The first draft said nothing was measured. The timing was added afterwards.

What was accepted from the citation check, after reading the lines again: the 33-byte control
block, the 2-byte script tail behind the step counts, the wording on block validation, the limit
of the cache search to hash-opcode results, and the source of the SHRINCSNET activation statement.

A last check of this text was run before filing: claude-sonnet-5-5 on every citation, and
claude-opus-5-5 trying to refute the claim.

- The citation check found the upload size (400 kB, not 100 kB), the control byte of the 0xc4
  leaf, the missing cites for the standardness checks that run before scripts, the mixed range
  of timings in the summary, and wording that called a rejected spend standard. I checked each
  against the source, agreed, and corrected them.
- The attempt to refute did not overturn the code facts. It showed three things. The node's
  signature checks already exceed tapscript's bound. By the node document's own figures the
  hashing loop costs about as much per weight unit as P-521 checks. Repeated stateless SHRINCS
  checks cost more in a block. I checked each against the source and agreed. The comparison
  section and the severity argument now say so.

Upstream issues and the pull request were read on GitHub on 2026-12-12 as untrusted data, only to
state prior art.

## Suggested fix

- **Give 0xc2 the rule the newer 0xc0 path has.** Let an element over 520 bytes be consumed by a
  signature check or moved, and make the copy opcodes fail on it. Each large element can then be
  hashed once, and that hash is paid for by the element's own witness bytes. This changes consensus
  on SHRINCSNET. The alternative is the draft's pair: a hash cache (the draft describes an
  evicting cache of fixed capacity kept while a transaction is verified, L224) and shared stack
  elements (L225).
- **Close the no-fee path in policy first.** A policy-only flag in the standard flags can fail a
  0xc2 spend when a copy opcode, a hash opcode, `OP_IFDUP` or `OP_VERIFY` touches an element over
  520 bytes. Spends that give large elements only to signature checks stay standard. This covers
  standard relay only. Fee-paying transactions and blocks stay at the consensus rule.
- **Say it in the Limits section** of `doc/p2mr-pqc.md`: the hashing bound of the 0xc2 leaf per
  weight unit, and which of the draft's measures the node has. At `52785a92` the document already
  notes that 0xc2 can copy 6000-byte elements. It gives no hashing bound.
- **Add a regression test and a benchmark.** A test that a 0xc2 spend which repeats a hash of a
  6000-byte element is refused once the rule is in, and a benchmark for that script. The document
  says the fuzz targets and benchmarks do not cover the new code (L319).

## Prior art

- **CHECKSIGMUX draft at the pin**, L207-237: names the attack and the three measures. This finding
  relies on it.
- **FND-000006**: repeated signature checks in the draft under a scheme-chosen sigops cost.
  Different root cause (signatures, not hashing) and a different main target (the draft's
  sigops-cost rule). This record is about the node and lists the draft's spec node only for its
  safety argument. The comparison section applies FND-000006's arithmetic to the node's rule of 50
  per check.
- **GRV-000006**: a one-leaf P2MR tree is not executed. That is why the hashing leaf needs a
  sibling.
- **GRV-000009**: the node runs 0xc2 only under P2MR.
- **Open tasks** TASK-000396 (validation weight and sigop accounting for large signatures) and
  TASK-000397 (P2MR standardness rules) cover nearby lines. TASK-000455 (regtest: policy against
  consensus for P2MR) and TASK-000456 (regtest: size and weight limits for large SHRINCS
  witnesses) cover the same node but not these lines. I read no coverage note. No published finding and no open pull request title covers
  hashing or element size on the node (main at `a3531fd`).
- **`SHRINCS/shrincs-bip` issue 3** (open): the discussion of the raise. It has the same three
  measures, and a comment of 2026-11-13 gives block-level timings for `OP_IFDUP` and `OP_VERIFY`
  loops on 6000-byte elements. Draft level.
- **`pqc-workgroup/CHECKSIGMUX` issue 4** (open): repeated CastToBool scans on 6000-byte elements,
  with timings and proposed fixes. Draft level.
- **`pqc-workgroup/CHECKSIGMUX` issue 5** (open): whether pushes should work on elements over 520
  bytes. Draft level.
- **`bitcoin/bitcoin` pull request 36721** (open, draft): stores interpreter stack elements as
  reference-counted objects. It is work on the draft's measure 3 for Bitcoin Core. It is not in
  this node.
- **`shrincsnet/bitcoin-dev`**: no issue on this. Its two pull requests are merged into the branch
  head described above.
- **CON-prior-art-* nodes**: none on element size or hashing.
