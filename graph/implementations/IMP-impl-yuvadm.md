---
id: "IMP-impl-yuvadm"
type: "implementation"
title: "yuvadm shrincs (no_std Rust)"
summary: "no_std Rust family-A implementation; same vector fingerprints as R0. Tier-1 differential target."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-yuvadm"
    path: "."
    permalink: "https://github.com/yuvadm/shrincs/tree/fa5eb85a664562efc74a50a99b69e4cdf71819ca/"
links:
  - type: "cites"
    target: "PIN-R0-impl-yuvadm"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window f6ec72b"
license: "MIT"
---

# yuvadm shrincs (no_std Rust)

no_std Rust family-A implementation; same vector fingerprints as R0. Tier-1 differential target.

- Repository: `yuvadm/shrincs` at `fa5eb85a664562efc74a50a99b69e4cdf71819ca`
- Family: A; review tier: Tier-1; BIP window: f6ec72b
- Upstream license: `MIT` (see `baseline/R0/PIN-R0-impl-yuvadm.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
