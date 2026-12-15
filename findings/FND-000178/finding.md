---
id: "FND-000178"
type: "finding"
title: "Crash-recovery replay does not recreate the Tripwire marker coin, so a node that crashes in a split coins flush restarts with the Tripwire untripped"
summary: "At the node pin, startup replay (ReplayBlocks, RollforwardBlock) never re-adds the Tripwire marker coin. A node that crashes in a multi-batch coins flush covering the tripping block restarts untripped, accepts 0xc4 spends and mines blocks its peers reject. Reproduced on regtest with tiny batches."
authors: [69010457]
agent:
  tool: "claude-code"
  model: "claude-fable-5-2"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "4830-4850"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L4830-L4850"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "4852-4937"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L4852-L4937"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2511-2518"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2511-L2518"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2628-2648"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2628-L2648"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2253-2267"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2253-L2267"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "196-210"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L196-L210"
  - pin: "PIN-R1-net-node"
    path: "test/functional/feature_p2mr.py"
    blob: "3e9387acd9aec9119c7053ecd25b466d0b985882"
    lines: "621-638"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/test/functional/feature_p2mr.py#L621-L638"
links:
  - type: "about"
    target: "PIN-R1-net-node"
finding_type: "impl-bug"
claim: "Under the condition that the Tripwire has been tripped and a node stops abruptly during a coins-database flush that is written in more than one batch, covers the tripping block and has not yet written the marker coin, the node at d8b78453 rebuilds its UTXO set at the next start through ReplayBlocks and RollforwardBlock (src/validation.cpp L4852-4937 and L4830-4850) without the marker coin, so it reports the Tripwire as not tripped and accepts spends through leaf version 0xc4 in its mempool and in blocks, contrary to doc/p2mr-pqc.md L196-208 (every block after the tripping one is invalid if it spends through the ECC leaf version, and only a reorganization of the tripping block removes the record) and to what ConnectBlock does for the same block (L2643-2644)."
targets: ["PIN-R1-net-node"]
claimed_severity: "low"
severity_argument: "Row relied on (policy/severity.yaml, low): 'A deviation with no plausible path to a broken property; defence-in-depth suggestions; edge-case non-interoperability with no security effect.' Reasons: no unforgeability or key-secrecy property is touched; the wrong state stays on the one node whose database was replayed and its peers reject what it produces; and no remote party can bring it about with this defect alone. It needs a tripped Tripwire (a P-521 break, or a test key), a flush split into several batches (above 32 MiB by default, which by my reading happens in a large initial sync or with a lowered -dbbatchsize, not in the periodic flush of a synced node on a small chain) and an abrupt stop or write error inside that flush before the marker is written. The argument for medium (row: 'A measurable loss of security margin that keeps the property intact; a spec ambiguity or discrepancy that can plausibly make independent implementations disagree on validity; a misuse hazard the spec does not guard against.'): the effect is a disagreement on block validity, shown end to end on regtest, it is silent, and the rule the node drops is the one that protects 0xc4 outputs once P-521 is broken. I claim low because that disagreement is confined to a node that has in effect fallen back to the rules before the trip, like a node that missed a soft fork, and because reaching it needs local events an attacker does not control. The section Reach and maximum impact gives the code references."
assumptions:
  - "doc/p2mr-pqc.md L196-208 states the intended consensus rule: after the tripping block, 0xc4 spends are invalid in every later block, and only a reorganization of the tripping block undoes that."
  - "The node's own crash simulation (-dbcrashratio, src/txdb.cpp L182-187) is a fair model of an abrupt stop between two batch writes: it exits right after a partial batch has been written."
  - "A flush that fits in one batch is atomic, so a node is exposed only when a flush is split, that is above -dbbatchsize (32 MiB by default)."
  - "On a network that uses the consensus Tripwire key, tripping needs someone who can forge P-521 signatures; on a test network it needs the holder of the key given with -testp2mrtripwirekey."
evidence: "Code reading at the pin plus a local regtest reproduction; no public network was used. Code: RollforwardBlock (src/validation.cpp, blob eba27649, L4830-4850) spends inputs and adds outputs only; the marker coin is created only in ConnectBlock (L2643-2644). Reproduction: evidence/tripwire_crash_replay.py (three regtest nodes of a build from d8b78453: victim with -dbbatchsize=1 -dbcrashratio=1, control, negative control with -dbbatchsize=1 only) and evidence/results.txt (options, key RPC results and log lines of three runs). In the main run the tripping block is at height 122; after the simulated crash the victim logs the replay from 121 to 122 and commits 3 changed outputs, then reports tripped false with 128 txouts, while both other nodes report tripped true at height 122 with 129 txouts and a different hash_serialized_3 on the same best block. A valid 0xc4 spend is accepted by the victim's mempool and refused by the others; the victim mines it and both others reject that block. A boundary run with -dbbatchsize=300, where the first batch already holds the marker, shows no divergence."
finder_confidence: 0.9
prior_art: "Checked on main at 274a106: findings/ (FND-000148 and FND-000153 mention the Tripwire: vector gaps and the mainnet test-key option), findings/coverage/ (no note mentions the Tripwire), graveyard/ (GRV-000003 lists the trip conditions and the disconnect path, not crash recovery), tasks 399, 400, 452, 453, 462 and 488, and the open follow-ups: none covers the replay path. A search of the issues and pull requests of shrincsnet/bitcoin-dev for RollforwardBlock, ReplayBlocks and tripwire found nothing on it. The roll-forward code is the same at the branch head 52785a92 on 2026-12-12."
task: "TASK-000395"
lease: "LSE-000361"
---

# Crash-recovery replay does not recreate the Tripwire marker coin, so a node that crashes in a split coins flush restarts with the Tripwire untripped

## Claim

The node records a tripped Tripwire as one coin in the UTXO set, the marker. `ConnectBlock` adds it and
`DisconnectBlock` removes it. There is a third code path that applies blocks to the UTXO set: the replay that runs
at startup after a coins flush was interrupted. That path, `RollforwardBlock`, does not know the marker.

So if a node stops abruptly while it is writing a flush in several batches, the flush covers the tripping block,
and the marker has not been written yet, the node comes back with the block applied and the marker missing. From
then on it treats the Tripwire as never tripped:

- `getp2mrtripwireinfo` reports `tripped: false`;
- its mempool accepts spends through leaf version 0xc4, and it puts them in block templates;
- it accepts blocks with such spends, which every other node rejects.

This contradicts `doc/p2mr-pqc.md` L196-208: after the tripping block every later block with a 0xc4 spend is
invalid, and only a reorganization of the tripping block removes the record.

## Code path

All references are to `shrincsnet/bitcoin-dev` at `d8b78453361927175ce9c3c4465bd9294659f26a`.

1. **The marker is the only record.** `IsP2MRTripwireTripped` is `view.HaveCoin(GetP2MRTripwireMarker())`
   (`src/validation.cpp`, blob `eba27649`, L2264-2267). Block validation (L2516-2518) and both mempool script checks
   (L1141-1143, L1183-1185) take the ECC-disabled flag from it.
2. **Only `ConnectBlock` creates it.** After the transaction loop (L2643-2644):

   ```cpp
   if (trips_tripwire && state.IsValid()) {
       view.AddCoin(GetP2MRTripwireMarker(), Coin{CTxOut{0, CScript{} << OP_FALSE}, pindex->nHeight, /*fCoinBaseIn=*/false}, /*possible_overwrite=*/false);
   ```

   (quoted from `src/validation.cpp` at the pin, MIT licence). `DisconnectBlock` removes it when its height equals
   the height of the block being disconnected (L2253-2256).
3. **A flush can be split.** `CCoinsViewDB::BatchWrite` (`src/txdb.cpp`, blob `978b5297`, L135-199) first records
   the pair (new tip, old tip) in the database, then writes the dirty coins. Whenever the batch grows past
   `batch_write_bytes` it writes a partial batch (L177-181). Only the last batch replaces the pair with the new best
   block (L192-194). The default size is 32 MiB (`src/kernel/caches.h`, blob `c355ed0a`, L21); `-dbbatchsize`
   changes it. Dirty entries are written in the order in which they became dirty (`src/coins.h`, blob `643a0074`,
   L138-150 appends to the tail of the list), and the marker is the last entry its block adds.
4. **Startup replays an interrupted flush.** `LoadChainstate` calls `ReplayBlocks` (`src/node/chainstate.cpp`,
   blob `c27447b7`, L111-114). If the pair from step 3 is still in the database, `ReplayBlocks`
   (`src/validation.cpp` L4852-4937) disconnects the blocks of the old branch with `DisconnectBlock` and applies
   the blocks up to the new tip with `RollforwardBlock` (L4928).
5. **`RollforwardBlock` skips the marker.** Its whole effect on the view (L4840-4848) is:

   ```cpp
   for (const CTransactionRef& tx : block.vtx) {
       if (!tx->IsCoinBase()) {
           for (const CTxIn &txin : tx->vin) {
               inputs.SpendCoin(txin.prevout);
           }
       }
       // Pass check = true as every addition may be an overwrite.
       AddCoins(inputs, *tx, pindex->nHeight, true);
   }
   ```

   (same file and licence). It spends the Tripwire output like any input and adds nothing for it. The word
   "Tripwire" occurs in `src/validation.cpp` only at L1141, L1183, L2253-2266, L2511-2646 and L3133-3135.
6. **Nothing later repairs it.** `ReplayBlocks` then flushes and sets the best block to the new tip (L4933-4934).
   The startup database check does not notice: `DisconnectBlock` treats a missing marker as nothing to undo, and
   the level 4 reconnect works on a cache that is thrown away.

A second way into the same state, by reading only: if the interrupted flush is a reorganization, the new branch
trips the Tripwire at height h, and the marker was already written, then the rollback of the old branch's block at
height h removes the marker (L2254 compares heights only) and the roll-forward does not restore it. This variant
was not reproduced.

## Reproduction on local regtest

- **Pin and build.** `PIN-R1-net-node`, commit `d8b78453361927175ce9c3c4465bd9294659f26a`, built from source with
  CMake and Ninja, `RelWithDebInfo`; GUI, bench, fuzz, ZMQ and IPC off.
- **Script.** `evidence/tripwire_crash_replay.py`, written for this finding on top of the node's own functional
  test framework. Three regtest nodes, P2MR active from height 120, a test Tripwire key on all of them.
- **Command.** `python3 tripwire_crash_replay.py --configfile=<build>/test/config.ini --tmpdir=<run directory>`,
  with `--dbbatchsize`, `--dbcrashratio` and `--extrablocks` for the other runs. The run files do not store the
  command line; this form is reconstructed from the script's options and the options each run recorded.
- **Node options and why they hit the window.**
  - Victim: `-dbbatchsize=1 -dbcrashratio=1`. A batch size of one byte makes every dirty coin its own partial
    batch. A crash ratio of 1 makes the node exit after the first partial batch. So the flush stops after one
    entry, long before the marker, which is the last of the four entries of the tripping block.
  - Negative control: `-dbbatchsize=1` only. Same split flush, completed.
  - Control: no extra options, never restarted.
- **Steps.** The control mines the block that spends a Tripwire output; the other two get it with `submitblock`.
  `gettxoutsetinfo` forces the coins flush. The victim exits in the simulated crash and is started again without
  the two options.

Results of the main run (`run6-coordinator`; details and the other runs in `evidence/results.txt`):

| After the restart, all on the same best block at height 122 | Victim | Control | Negative control |
|:--|:--|:--|:--|
| `getp2mrtripwireinfo` | tripped false | tripped true, height 122 | tripped true, height 122 |
| `gettxoutsetinfo` txouts | 128 | 129 | 129 |
| `hash_serialized_3` | `ba5ba089...` | `6cf8d434...` | `6cf8d434...` |
| `testmempoolaccept` of a valid 0xc4 spend | allowed | refused, ECC leaf version disabled | refused, same reason |
| `generateblock` with that spend | block mined at height 123 | refused | refused |
| `submitblock` of the victim's block | - | `block-script-verify-flag-failed` | `block-script-verify-flag-failed` |

Victim log, in order: the Tripwire is tripped at height 122; "Writing partial batch"; "Simulating a crash.
Goodbye."; after the restart "Replaying blocks", "Rolling forward to ... (121 to 122)", "Committed 3 changed
transaction outputs". The negative control committed 4. The control lists the victim's block as `invalid` in
`getchaintips`.

One more observation from the same run: the victim then mined a spend of the second Tripwire output, which the
other nodes had refused, and now reports the Tripwire as tripped at height 124 on its own branch.

- **Boundary run** (`run4-late-crash`, `-dbbatchsize=300`, three more blocks before the flush): the first batch is
  large enough to hold the marker. The victim replays 121 to 125 and ends in the same state as the other two. So
  the outcome depends on whether the marker was written before the stop, as the code path says.
- **Longer replay** (`run5-early-crash-4blocks`, `-dbbatchsize=1`, three more blocks): the victim replays 121 to
  125 and again comes back untripped, with 131 txouts against 132.

## Reach and maximum impact

Answers are from the pinned code unless marked as inferred.

### Can a remote party cause the crash, or make it more likely?

Not with this defect alone.

- **When a flush is split.** `BatchWrite` writes a partial batch only when the batch exceeds `batch_write_bytes`
  (`src/txdb.cpp` L177-181), 32 MiB by default (`src/kernel/caches.h` L21). Below that, the head-blocks record,
  all coins and the new best block go into one LevelDB write (L163-164, L192-197), and there is no window.
- **How large flushes get.** A synced node writes the coins on a timer of 50 to 70 minutes
  (`src/validation.cpp` L99-100, L2814), plus when the cache is large or over its limit (L2810-2812). The code's
  own estimate is about 48 bytes per coin on disk (L2852). *Inferred:* 32 MiB is then some hundreds of thousands of
  changed coins in one flush. On a small signet the periodic flush of a synced node stays far below that and is a
  single batch. The window exists mainly in the initial sync, `-reindex` or `-reindex-chainstate` of a chain with
  that much coin churn around the tripping block, or with a lowered `-dbbatchsize` (a debug-only option,
  `src/init.cpp` L523).
- **Write errors and a full disk.** A failed batch write throws (`src/dbwrapper.cpp`, blob `7406cecc`, L46-54 and
  L319-320); `FlushStateToDisk` turns that into a fatal error and the node shuts down (`src/validation.cpp`
  L2891-2892). `BatchWrite` does not undo batches it has already written, so a write error after the first partial
  batch leaves the same head-blocks record and the same replay at the next start. A free-space check runs before
  the flush (L2857-2858), which makes a plain full disk less likely to land inside the flush. Not reproduced.
- **A crash between flushes is harmless.** The database is then still at the old best block with no head-blocks
  record. `ReplayBlocks` returns at once (L4860), `LoadChainTip` sets the tip to the database's best block
  (L4633-4637), and the later blocks are connected again through `ConnectTip` and `ConnectBlock` (L3093), which
  recreates the marker.
- **What an attacker needs beyond this bug.**
  1. A tripped Tripwire: a P-521 break, or the test key.
  2. A flush on the target that is split and covers the tripping block. *Inferred:* someone who can fill blocks
     with many small outputs near the tripping block raises the flush size for nodes that sync through it later,
     but cannot choose a node's flush times.
  3. An abrupt stop of the target inside that flush, before the marker entry: a separate crash bug, a kill, a power
     loss or an I/O error. Nothing in this finding provides one.
- **The default batch size on this small chain.** The same script with `--dbbatchsize=33554432` and
  `-dbcrashratio=1` (run7) wrote the flush as one final batch: the victim's log has no partial-batch line, the crash
  simulation, which sits inside the partial-batch branch (`src/txdb.cpp` L177-188), was never reached, and the
  node kept running, so the script stopped at the step that expects the simulated crash. No divergence can arise
  on that path. `run4-late-crash` (300 bytes) shows the other boundary, a split flush whose first batch already
  holds the marker.

### Is the wrong state limited to the node that crashed?

Yes. The marker is local database state and is not sent to peers.

- **Transactions.** The affected node accepts 0xc4 spends and offers them to its peers. A healthy peer refuses
  them in its own mempool checks (`src/validation.cpp` L1141-1143, L1183-1185), as the control nodes did in the
  reproduction. `src/net_processing.cpp` (blob `76f352f6`) has no function that punishes a peer for a rejected
  transaction (no match for `MaybePunishNodeForTx`).
- **Blocks.** A block with a 0xc4 spend after the tripping block fails on healthy nodes with a consensus error
  (`src/validation.cpp` L2620-2624 or L2662-2666). They mark it invalid and, unless it came as a compact block,
  call `Misbehaving` for the peer that sent it (`src/net_processing.cpp` L2044-2048). So the affected node gets
  isolated; it does not convert others.
- **If the affected node mines.** Its templates include 0xc4 spends that reach its mempool and pass its own
  `TestBlockValidity` (`src/node/miner.cpp` L239). *Inferred:* healthy peers do not relay such transactions, so
  they would have to be submitted to it directly. The blocks are rejected by everyone else: lost work.
- **If it is the signet block signer.** The signature on a signet block is a separate check
  (`src/validation.cpp` L3999) and does not make the block valid. *Inferred:* if the only signer is affected and
  signs a block with a 0xc4 spend, it continues on its own branch while healthy nodes stay on the last valid
  block. That is a stall of the network until the signer rebuilds its chainstate, not a spread of the wrong state.
- **Copies of its database.** *Inferred:* a copy of the affected node's data directory carries the missing
  marker with it. A UTXO snapshot dumped on that node would lack the marker too, but a snapshot loads only where
  its hash is listed in the chain parameters (`src/validation.cpp` L5853, L5989-5993).

### Does the node detect or repair it by itself?

No.

- **Startup check.** The default is level 3 over the last 6 blocks (`src/validation.h` L77-78). Level 3
  disconnects blocks in memory (`src/validation.cpp` L4763); `DisconnectBlock` acts on the marker only when it is
  present (L2254-2256) and does not count a missing one as an inconsistency. Level 4 reconnects on a temporary
  cache (L4792-4810) that is discarded. *Inferred:* if the tripping block is inside the checked range, the level 4
  reconnect trips the Tripwire in that cache and would then fail on a later block with a 0xc4 spend, if the node
  has accepted one; otherwise it passes.
- **Other checks.** No code compares the marker with the chain; the references listed in step 5 of the code path
  are all there is.
- **Later blocks.** They do not restore the marker. A later Tripwire spend trips it again at a different height,
  which the main run showed (height 124 against 122).
- **Coinstats index.** It is built from blocks and has no Tripwire code, so it never counts the marker (doc
  L317-318). *Inferred:* on the affected node the index and `gettxoutsetinfo` agree, so that comparison gives no
  signal there.
- **`getp2mrtripwireinfo`.** It reads the marker (`src/rpc/blockchain.cpp`, blob `4a38e208`, L1633-1635) and so
  reports the wrong state. It is a symptom only when compared with another node.
- **Recovery.** Restart once with `-reindex-chainstate`: the coins database is wiped
  (`src/node/chainstate.cpp` L90-93), `ReplayBlocks` has nothing to do, and every block goes through `ConnectBlock`
  again, where the trip is detected whether or not scripts are checked (L2628-2635). A pruned node cannot use that
  option (`src/init.cpp` L1036-1037) and needs a full `-reindex`. Not run.

### Maximum impact

- **What the node accepts that others reject.** Transactions and blocks with spends through leaf version 0xc4
  after the tripping block, including further Tripwire spends. Nothing else differs.
- **Can it be led onto a chain others reject?** Yes, in the way a node that missed a soft fork can: its rules are
  looser than its peers'. It follows such a chain only while that chain has the most work of the chains it
  knows. That needs a block producer who includes a 0xc4 spend: on a signet, the signer. *Inferred:* with honest
  block producers the affected node stays on the honest chain indefinitely, and the wrong state shows only in its
  mempool and in `getp2mrtripwireinfo`. If it does follow such a block, it returns when the honest chain has more
  work.
- **What an attacker gains.** Tripping presupposes that P-521 signatures can be forged. On healthy nodes the
  forger can no longer spend 0xc4 outputs. On an affected node the forger's 0xc4 spends are accepted into the
  mempool, so its operator can be shown unconfirmed payments that will never confirm elsewhere. Getting them into
  a block that the affected node accepts needs a block producer as well, and that block is rejected by the rest
  of the network. No coins move on the chain the healthy nodes follow.

## Why it matters

- **Two honest nodes disagree on validity.** Same software, same options, same chain; one accepts blocks the
  other rejects. A miner or block signer in this state can build blocks the network refuses. The disagreement
  stays with the affected node (see Reach and maximum impact).
- **It is the post-break rule that is lost.** The Tripwire trips only when P-521 signatures can be forged. From
  that moment 0xc4 outputs are protected only by the rule that disables them. A node that forgot the trip accepts
  spends of those outputs again.
- **It is silent and it persists.** Nothing in the log says the record was lost. The node does not rebuild it
  from the chain; the state lasts until the chainstate is rebuilt or the node happens to see another Tripwire
  spend, which then records a different height.
- **The existing test would not catch it.** `feature_p2mr.py` L621-626 checks the state after a clean restart, and
  L628-638 after `invalidateblock` and `reconsiderblock`. No test at the pin interrupts a flush with the Tripwire
  tripped.

## Conditions and limits

- **A tripped Tripwire is required.** With the consensus key that means someone who can break P-521 and chooses
  to spend the output; on a test network, the holder of the key set with `-testp2mrtripwirekey`. Before that
  moment the defect has no effect.
- **The flush must be split.** With the default batch size a flush is one atomic batch until it carries more
  than 32 MiB of changes. On a small chain that is unlikely in normal operation. By my reading it is to be
  expected during the initial sync of a chain with heavy coin churn, and for any node started with a small
  `-dbbatchsize` (see Reach and maximum impact). The reproduction used batch
  sizes of 1 and 300 bytes. At the default size the small test chain flushed in one batch and nothing diverged
  (run7); **a flush large enough to split at the default size was not tested.**
- **The stop must fall in the window.** After the first batch is written and before the batch that holds the
  marker. The flush must also cover the tripping block: once the marker has reached the database in a completed
  flush it is durable, apart from the reorganization variant above.
- **Only the node's own crash simulation was used** (`-dbcrashratio`, which exits the process right after a
  partial batch). A real kill or power loss was not tested.
- **What an operator sees.** A normal start with "Replaying blocks" and "Rolling forward" in the log, then
  `getp2mrtripwireinfo` with `tripped: false` on a chain where other nodes report true, and a `gettxoutsetinfo`
  result one coin short of theirs.
- **Recovery.** Rebuilding the chainstate from the blocks (`-reindex-chainstate` or `-reindex`) goes through
  `ConnectBlock` and recreates the marker. I state this from the code; it was not run.

## Suggested resolution

Make the roll-forward restore the record, for example by re-deriving the marker in `RollforwardBlock` from data
that survives a partial write: the block being rolled forward and the coins it spends. The detail needs care,
because an input may already have been erased by a batch written before the stop. An alternative is to keep the
record outside the set of coins that a partial flush can tear, or to refuse to continue and ask for a chainstate
rebuild when a replay crosses a block that spends a Tripwire output. A crash test in the style of the existing
`feature_dbcrash.py`, with the Tripwire tripped, would guard whichever fix is chosen.

## Not claimed

- No effect before the Tripwire trips, and none on a network where P2MR is not active.
- No claim about how likely the window is at the default batch size; no flush large enough to split at that size
  was tested.
- No loss of funds was demonstrated. The victim's block was rejected by the other nodes.
- No defect in the normal connect, disconnect, reorganization or clean-restart paths; those behaved as documented
  in reading and in the negative control.
- Nothing about SHRINCS itself or about the P-521 verifier.

## Test network

Local regtest only (`test_network: local-regtest`): pin `PIN-R1-net-node`, commit
`d8b78453361927175ce9c3c4465bd9294659f26a`. Block hashes, heights and the transaction id are in
`evidence/results.txt`. Nothing was sent to the SHRINCSNET signet or to any other network.
