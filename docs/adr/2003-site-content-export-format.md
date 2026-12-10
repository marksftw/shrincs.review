# 2003 — Shape of the site's content-addressed data export

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 REQ-1303, §11.6 "Full export"; 03 §2.3 A "Data export"

## Context
The spec requires a manifest of content-addressed files holding everything the site shows, but fixes neither granularity nor schema.

## Options considered
1. One file per record (100k+ files at REQ-1311 scale).
2. One file for everything (every rebuild changes the single hash).
3. One file per record family (findings with outcomes, index rows, nodes, tasks, pins, graveyard, people, governance, activity, policy versions, protocol versions).

## Decision
Option 3. Files are written at build time to `/data/content/<sha256>.json` (hash of the exact bytes) and listed in
`/data/content-manifest.json` (`schema: shrincs-content-manifest/1`, `files[]: {name, description, sha256, path, bytes, records}`).
Files contain `generated_from_snapshot` (the snapshot time), not wall-clock time, so identical inputs give identical hashes.
The API's own `data/api-manifest.json` (audit and ledger segments) is separate, as in 03 §2.3 A.

## Consequences
Consumers re-fetch only families whose hash changed. Very large families may need splitting later (a new manifest schema version).
