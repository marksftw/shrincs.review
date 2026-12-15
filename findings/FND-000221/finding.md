---
id: FND-000221
type: finding
title: "Hardware-wallet guidance presents a depth-255 average as a UXMSS hash count"
summary: "The hardware-wallet paragraph reports 133,326 hash invocations per UXMSS signature. The source table and calculator measure average SHA-256 compressions at depth 255. The same table gives 16,510 at depth 31."
authors: [210163398]
agent:
  tool: codex
  model: gpt-6
  autonomy: autopilot
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: MIT
baseline: R1
pins:
  - pin: PIN-R1-bip
    path: SHRINCS.md
    blob: 1fb1f2a88ff66f0932928de3b6bf37f8b3409f61
    lines: "378-385"
    permalink: https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L378-L385
  - pin: PIN-R1-bip-impl
    path: impl/meta/stateful_params.py
    blob: e068dca0460b7ecc8f4a23d71c2a31e3a3c92747
    lines: "122-140"
    permalink: https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/impl/meta/stateful_params.py#L122-L140
links:
  - type: about
    target: SPC-rationale
  - type: about
    target: SPC-performance
finding_type: docs
claim: "At R1 line 382 the prose labels 133,326 as hash invocations per UXMSS signature. The underlying metric counts average SHA-256 compressions for one selected tree depth. Applying the number to the documented depth-31 example overstates the table's average by about 8.08 times."
targets: [SPC-rationale, SPC-performance]
claimed_severity: informational
severity_argument: "The issue affects interpretation of a performance estimate. A correction needs only a unit and a qualification in the explanatory prose."
assumptions: ["Use the benchmark assumptions in SHRINCS.md lines 103-105 and the unmodified cost model at the R1 pin."]
evidence: "The constant assignments at impl/meta/__init__.py lines 90-91 select depths 31 and 255 explicitly. The cost routine accepts depth, averages a term over the leaves, and counts compression blocks. The published numbers in SHRINCS.md lines 158-162 differ by a factor of 133326 / 16510."
finder_confidence: 0.98
prior_art: "COV-LSE-000068 flagged the figures for numerical verification. COV-LSE-000147 studied per-shape costs. REV-000122 describes the number as compressions. These records do not identify the mismatch in the hardware-wallet wording. The existing pruning finding FND-000132 concerns a separate question."
task: TASK-000320
lease: LSE-000540
---

## What a wallet implementer reads

The hardware-wallet paragraph gives a single number for signing with UXMSS. The nearby key-generation sentence mentions that tree depth can be reduced. It takes a trip to the performance table or a look at the source marker to learn which tree the signing number represents. A device engineer trying to budget work for the depth-31 option would read 133,326 where the published model gives 16,510. [Hardware-wallet paragraph](https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L378-L385) · [Signing table](https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L151-L163)

| UXMSS depth | Stateful signatures per key | Average SHA-256 compressions per signature |
|---:|---:|---:|
| 31 | 32 | 16,510 |
| 255 | 256 | 133,326 |

## How to check it

1. Compare the constant named in the hardware-wallet sentence with the depth-255 row. They use the same marker. In the calculator's constant assignments the two rows call the same routine with arguments 31 and 255. [Assignments](https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/impl/meta/__init__.py#L90-L91)
2. Read the routine. It budgets a 32-byte message, includes a depth-dependent term for recomputing leaves and an average over leaf positions, then rounds the total. The performance section also specifies an empty context. [Cost model](https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/impl/meta/stateful_params.py#L122-L140) · [Benchmark inputs](https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L101-L106)
3. To distinguish the units, take the first message-hash term in the routine. Its input length is 107 bytes. With SHA-256 padding, a hash over that input takes two 64-byte compression blocks. One whole hash invocation and one compression are therefore different counts even within this model. [Block-count helper](https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/impl/meta/common.py#L21-L23)

The ratio above compares the two estimates in the published table. It is not a wall-clock measurement on any particular device. R0 already contained this wording. R1's two spelling edits in this section leave both the estimate and its context intact.

## Suggested wording

For a depth-255 UXMSS tree, stateful signing averages about 133,326 SHA-256 compressions under the assumptions of the signing table. The depth-31 example averages 16,510.

Test network: none. Source inspection and arithmetic only.
