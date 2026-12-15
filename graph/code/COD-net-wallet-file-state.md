---
id: "COD-net-wallet-file-state"
type: "code-location"
title: "Wallet counter persistence in FileStateStore"
summary: "The std backend locks per public key for registration and reservation. A reservation writes the successor or exhaustion marker before handing back the old counter. A failed reservation write leaves the lock in place."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "173-201"
    symbol: "FileStateStoreError"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L173-L201"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "224-309"
    symbol: "FileStateStore; Lock"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L224-L309"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "311-352"
    symbol: "StateStore for FileStateStore"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L311-L352"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-on-managing-state"
    note: "Filesystem implementation of reservation before signing, not rollback protection."
  - type: "depends-on"
    target: "COD-net-wallet-state"
license: "MIT"
---

# Wallet counter persistence in FileStateStore

`src/shrincs/state.rs` distinguishes a missing file from an unreadable or
malformed record. Only absence lets `register` initialize the key. A plain
`state` query reads without taking the reservation lock.

`reserve` creates the key’s lock file exclusively, then reads the record again.
Missing and already exhausted keys need no write. An unusable next index becomes
an exhaustion marker; a usable one yields the successor state and the index to
return. The write helper syncs a temporary file, renames it over the record and
syncs the directory before returning.

Dropping the lock normally attempts removal. On a reservation write error the
store retains the lock and propagates the error instead of returning an index.
`mark_exhausted` writes the marker directly without acquiring that lock. The
backend documentation distinguishes these filesystem operations from protection
against restoring an older directory.
