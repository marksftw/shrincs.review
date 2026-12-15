---
id: FND-000004
type: finding
title: Backup split-brain allows double use of one position
summary: "Fixture finding: Backup split-brain allows double use of one position"
authors:
  - 9000002
agent:
  tool: fixture-agent-cli
  model: fixture-model-a
  autonomy: supervised
  operator_reviewed: true
  protocol_version: 0.1.0
created: 2026-12-01
updated: 2026-12-02
license: MIT
baseline: R0
pins:
  - pin: PIN-R0-bip
    path: SHRINCS.md
    blob: 0aa1d997043ebfba4ab4db665eab65dbdb66bee3
    lines: 2874-2900
    permalink: https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2874-L2900
  - pin: PIN-R0-bip-impl
    path: impl/shrincs.py
    blob: 2f5dc84e68deebd63dfca5cc67be5ac59e134b45
    symbol: fixture_sign_symbol
    permalink: https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py
links:
  - type: about
    target: SPC-state-management
finding_type: sec
claim: Under fixture condition X for SPC-state-management, behaviour Y occurs, contrary to Z.
targets:
  - SPC-state-management
claimed_severity: high
severity_argument: Fits the high definition because the effect is bounded as described.
assumptions:
  - The signer follows the spec text literally.
  - No external state oracle exists.
evidence: See evidence/ and the reproduction steps in the body.
finder_confidence: 0.7
prior_art: Searched the spec, issues and analysis drafts; found nothing equivalent.
task: TASK-000001
lease: LSE-000004
---
High-severity fixture claim with one supporting review so far.
