---
id: FND-000005
type: finding
title: Explainer wording about tree height is unclear
summary: "Fixture finding: Explainer wording about tree height is unclear"
authors:
  - 9000007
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
    target: CON-merkle-tree
finding_type: docs
claim: Under fixture condition X for CON-merkle-tree, behaviour Y occurs, contrary to Z.
targets:
  - CON-merkle-tree
claimed_severity: informational
severity_argument: Fits the informational definition because the effect is bounded as described.
assumptions:
  - The signer follows the spec text literally.
  - No external state oracle exists.
evidence: See evidence/ and the reproduction steps in the body.
finder_confidence: 0.7
prior_art: Searched the spec, issues and analysis drafts; found nothing equivalent.
task: TASK-000001
lease: LSE-000005
author_response: "Author response fixture <script>alert('xss-resp')</script> with normal prose: we agree the wording can improve."
upstream_status: acknowledged
---
This body is an XSS fixture. Everything below must render inert.

<script>alert('xss-script')</script>

<img src=x onerror="alert('xss-img')">

A link: [click me](javascript:alert('xss-link')) and a safe one: [the spec](https://github.com/SHRINCS/shrincs-bip).
