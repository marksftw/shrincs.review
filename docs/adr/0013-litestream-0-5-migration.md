# 0013 — Move Litestream from 0.3.13 to 0.5.x

Status: PROPOSED (owner decision 2026-12-10: keep 0.3.13 for now; do not switch yet)
Date: 2026-12-10
Spec references: 03 §2.3 G (60-second WAL replication, restore); ADR 5011 (host binary pins)

## Context
The API host replicates SQLite with Litestream 0.3.13 (`infra/host/pins.json`). That release publishes no checksums
file and GitHub records no asset digest, so the pin is trust-on-first-use: the operator downloaded the official asset
on 2026-12-10 and recorded its sha256. Litestream 0.5.x publishes a checksums file with each release, so the pin
could be checked against an upstream-published value.

## Options considered
1. **Stay on 0.3.13** (current). Known config format (`litestream.yml.tmpl`), behaviour exercised on staging
   (WAL objects under `backups/web-wal/`, `restore -if-db-not-exists -if-replica-exists`). TOFU pin only.
2. **Move to 0.5.x.** Checksummed releases. But 0.5 changed the replica layout (LTX files instead of WAL segments and
   snapshots), parts of the config format, and the CLI. A 0.5 host can't restore from a 0.3 replica, so the move is
   a migration, not a version bump.

## Proposal
Do the move as its own PR, after launch is stable:
1. Pin the 0.5.x arm64 asset by the published checksum in `pins.json` (`verified` cites the checksums file URL).
2. Rewrite `litestream.yml.tmpl` for 0.5 and check every key against that version's docs; update `install.sh`
   (`restore` flags) and `infra/docs/runbooks/restore.md`.
3. Replicate to a **new prefix** (for example `backups/web-ltx/`), so the 0.3 replica stays intact for rollback;
   update the backups bucket lifecycle and the host IAM prefix.
4. Cut over: stop `shrincs-api`, take a final 0.3 snapshot, install the new release, let 0.5 start a fresh replica
   from the live database, then run the restore test from the new prefix on a scratch host before removing 0.3.
5. Keep the old prefix for the retention period, then delete it.

## Consequences
- Until then the Litestream pin stays TOFU; the runbook re-download check (deploy-first-test §3.1) is the control.
- The migration needs a short API maintenance window and a restore rehearsal.
