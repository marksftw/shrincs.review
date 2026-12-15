# 0002 — SQLite driver: `node:sqlite`

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: C37, 03 §2.3 A ("Hono + SQLite (WAL, BEGIN IMMEDIATE, busy_timeout = 5000)")

## Context
The Task API runs on Bun in production, while the spec requires vitest (which runs on Node) for tests.
`bun:sqlite` is unavailable on Node; `better-sqlite3` needs a native build whose prebuilt binaries are fetched from
outside the npm registry.

## Options considered
1. `bun:sqlite` in production and a separate driver in tests (two code paths).
2. `better-sqlite3` (native addon).
3. `node:sqlite` (`DatabaseSync`), which both Node 22 and Bun 1.4 provide.

## Decision
Option 3. One driver, no native build, same code under Bun and vitest. WAL, `BEGIN IMMEDIATE` and
`busy_timeout = 5000` are set as the spec says. Node prints an "experimental" warning; it is harmless.

## Consequences
If Bun's `node:sqlite` compatibility regresses, swap the thin adapter in `api/src/db.ts` for `bun:sqlite`.
