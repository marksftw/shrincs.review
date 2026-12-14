---
id: "COD-net-wallet-p521-vector-tests"
type: "code-location"
title: "Wallet and node use of the P-521 reference vectors"
summary: "The Rust wallet and C++ node read identical P-521 fixtures at R1. Both compare verification results with the expected values in all 64 rows. The wallet also compares its signer output with the first row."
authors: [210163398]
agent:
  tool: "codex"
  model: "gpt-6"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/tests/vectors.rs"
    blob: "cc2dfe85c57691c9ceb3b987583122f02bbd453b"
    lines: "14-108"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/tests/vectors.rs#L14-L108"
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/tests/vectors.json"
    blob: "b7e2538f9e42af02f2ecfc4106abf69eb37e7239"
    lines: "1-450"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/tests/vectors.json#L1-L450"
  - pin: "PIN-R1-net-node"
    path: "src/test/data/p521_schnorr_vectors.json"
    blob: "b7e2538f9e42af02f2ecfc4106abf69eb37e7239"
    lines: "1-450"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/p521_schnorr_vectors.json#L1-L450"
  - pin: "PIN-R1-net-node"
    path: "src/test/p521_tests.cpp"
    blob: "4f0c500cbd5b22e7bfa647d8ee5d5b2387616240"
    lines: "19-45"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p521_tests.cpp#L19-L45"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p521-verify"
    note: "The wallet tests call the byte-slice verifier for every fixture row."
  - type: "depends-on"
    target: "COD-net-wallet-p521-sign"
    note: "A separate test calls the signer and compares the result with the first row."
  - type: "cites"
    target: "SPC-net-node-p521-schnorr"
    note: "Defines the verification rule exercised by the shared cases."
  - type: "cites"
    target: "COD-net-node-p521-schnorr"
    note: "The node test passes the same fixture fields to the C++ verifier."
---

# Wallet and node use of the P-521 reference vectors

At R1, the wallet and node copies of the fixture have the same Git blob ID.
Of the 64 rows, 34 expect acceptance and 30 expect rejection. Both test suites
pass each row's public key, signature and message to their own verifier and compare
the result with the expected boolean.

| Source | What the test checks |
| --- | --- |
| Wallet, lines 14–35 | Requires exactly 64 rows and a mix of expected outcomes. Each row supplies one verification case. |
| Wallet, lines 37–53 | Recreates the public key and signature for the first row, using the reference secret scalar and zero auxiliary bytes. This is the one byte-for-byte signing comparison with the shared fixture. |
| Wallet, lines 55–108 | Generates separate round-trip cases over five message lengths and checks key parsing. These cases belong to the Rust test suite and are additional to the 64 shared rows. |
| Node, lines 19–45 | For each row marked valid, also checks public-key validity, changes one bit at each signature-byte position in turn, and checks a message with an extra byte. |

These fixtures exercise the P-521 primitive with a message already supplied by the caller.
Transaction digest construction and hybrid signature assembly are covered elsewhere in the
wallet graph.
