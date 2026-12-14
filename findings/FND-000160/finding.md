---
id: "FND-000160"
type: "finding"
title: "The p2mr_signet wallet example keeps SHRINCS state counters in the same directory as the seeds, so backing up the seeds backs up the counters"
summary: "examples/p2mr_signet.rs stores the key seeds in <dir>/wallet and the counters in <dir>/shrincs-state, in one directory that must never be copied or restored. Nothing enforces that. A seed backup carries the counter, and restoring it or running a copy reuses one-time leaves."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "examples/p2mr_signet.rs"
    blob: "31dd1b092a5ea646e38bfa31f990ca9b59903115"
    lines: "27-27"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/examples/p2mr_signet.rs#L27-L27"
  - pin: "PIN-R1-net-wallet"
    path: "examples/p2mr_signet.rs"
    blob: "31dd1b092a5ea646e38bfa31f990ca9b59903115"
    lines: "214-270"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/examples/p2mr_signet.rs#L214-L270"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "1-20"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L1-L20"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "220-262"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L220-L262"
links:
  - type: "about"
    target: "PIN-R1-net-wallet"
  - type: "about"
    target: "SPC-on-managing-state"
finding_type: "sec"
claim: "Under the condition that a user of the p2mr_signet example backs up or copies its directory, the wallet signs with a rolled-back or duplicated state counter. Backing up the directory is the natural way to keep the seeds, since the seeds of all keys are stored only there, in <dir>/wallet. After a restore, or on a second machine with a copy, the SHRINCS signer finds a registered key with a stale counter and signs statelessly no longer: it signs statefully with one-time leaves already used. At the wallet pin (shrincsnet/bdk-dev 88a2202), examples/p2mr_signet.rs writes the seeds to <dir>/wallet and opens the FileStateStore at <dir>/shrincs-state (L217, L237-244, L269). The only protection is the doc comment at L27, 'Never copy or restore it'. FileStateStore's own documentation says it is not rollback-resistant and must be excluded from backups (src/shrincs/state.rs L220-232). It detects neither a copy nor a restore, and nothing in the example binds the state to the device or warns at init. This contradicts SHRINCS.md On Managing State at R1 (L2988-2990: counters must not be backed up and restored, must not live in a user-accessible folder, must not be exported or imported) and the module's own design, under which a key restored from a seed backup has no state and signs statelessly (state.rs L13-15). That design holds only when the seed backup excludes the state."
targets: ["PIN-R1-net-wallet", "SPC-on-managing-state"]
claimed_severity: "medium"
severity_argument: "Medium row: 'a misuse hazard the spec does not guard against'. Here the example's layout creates the hazard. Restoring a wallet directory from a backup, or syncing it to a second machine, is routine user behaviour, and the example's only safeguard is a comment. The consequence is WOTS+C leaf reuse, after which forgery takes about 2^38.5 hash queries (COV-LSE-000144). This sits in the in-scope item bitcoin-state-reuse (backup split-brain), whose range starts at medium. Not high: it requires the user to act against the documented instruction, it is an example on a test network (SHRINCSNET signet), and the library's stateless default for unregistered keys is sound."
assumptions:
  - "Users and integrators copy example code and its directory layout, and back up wallet directories to keep seeds."
  - "Restoring <dir> from a backup taken before later stateful spends puts back an older next= counter for a registered key."
evidence: "Reading only; nothing built or run; no network used. examples/p2mr_signet.rs (blob 31dd1b09): L27 doc comment; L98-104 the Stored struct holds shrincs_seed, p521_seed and the secp256k1 secret, written to <dir>/wallet (L121-122, L139-150); L217 state_dir = <dir>/shrincs-state; L237-244 init registers the key in FileStateStore at state_dir; L269 spend opens the same store and signs through ShrincsSigner. src/shrincs/state.rs (blob f9e0144a): module docs L1-20 (state must not be backed up, restored, copied or rolled back; a key restored from a seed backup has no state); FileStateStore docs L220-232 (not rollback-resistant; exclude from backups); read and write keep only 'next=N' or 'exhausted' per key with no device binding or generation marker (L275-310); reserve reads the stored counter and advances it (L326-346)."
finder_confidence: 0.8
prior_art: "Checked findings on main and open PRs for p2mr_signet, FileStateStore and bdk-dev state: none. FND-000010 concerns docs/state.md's replication advice in the R0 spec text, not this wallet's layout. FND-000030 (reviewed in REV-000016) concerns docs/state.md L47, also not this code."
task: "TASK-000416"
lease: "LSE-000225"
---

# The p2mr_signet wallet example keeps SHRINCS state counters in the same directory as the seeds, so backing up the seeds backs up the counters

## Claim

`examples/p2mr_signet.rs` (wallet pin `shrincsnet/bdk-dev` `88a2202`) puts everything in one user-chosen directory:

| Path | Contents | Source |
|:--|:--|:--|
| `<dir>/wallet` | SHRINCS seed, P-521 seed, secp256k1 secret | L98-150 |
| `<dir>/shrincs-state/<key>.state` | `next=N`, the SHRINCS state counter | L217, L237-244, `state.rs` L275-310 |

The only protection is a doc comment (L27): "Never copy or restore it." Nothing enforces it:

- no binding of the state to the device or file system;
- no generation marker that would reveal a rollback;
- no warning at `init`.

`FileStateStore` documents itself as "not rollback-resistant storage" and asks callers to exclude it from backups
(`state.rs` L220-232). The example does the opposite: it puts the counters next to the one file the user must back
up.

## Failure path

1. **Back up.** The user runs `init`, then backs up `<dir>` to keep the seeds. The backup holds `next=0`.
2. **Spend.** The user spends twice through the PQC leaf. Counters 0 and 1 are used, and the state says `next=2`.
3. **Restore.** The disk fails, or the user moves machines, and restores `<dir>` from the backup. The store again
   says `next=0` for a registered key.
4. **Reuse.** The next stateful spend signs with leaf 0 again, on a different transaction. Two signatures on one
   WOTS+C leaf allow forgery in about 2^38.5 hash queries.

Copying `<dir>` to a second machine and spending from both gives the same result without any restore.

## Why it matters

- **It is the case the library tried to make safe.** The module documentation says a key restored from a seed
  backup has no state and signs statelessly (`state.rs` L13-15). That only holds if the seed backup excludes the
  state. The example joins them, so the safe default never applies.
- **It contradicts the spec.** SHRINCS.md On Managing State (R1 L2988-2990) says counters must not be backed up
  and restored, must not live in a user-accessible folder, and must not be exported or imported.

## Suggested resolution

- **Separate seeds from state.** Keep the state in a separate location that is not in the user's backup set, and
  make `init` say so. Restoring the seeds alone then yields a key with no state, which signs statelessly.
- **Or detect a copy or restore.** For example, keep a random instance identifier outside `<dir>` and mark the key
  exhausted when it does not match, or check a monotonic counter.
- **At minimum, warn at `init` and on every PQC spend** that restoring `<dir>` reuses one-time keys.

## Not claimed

- **No bug in the library.** `FileStateStore` is durable and locks correctly, and the library's stateless default
  for unregistered keys is correct.
- **No effect on verification or consensus.** This is signer-side state handling only.
