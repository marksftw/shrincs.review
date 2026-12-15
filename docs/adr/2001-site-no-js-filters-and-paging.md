# 2001 — Filters, paging and feeds on a static site without JavaScript

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §12 (findings index filters, board filters, audit "paged, filterable", activity filters, leaderboard windows), REQ-1314, ADR 0003

## Context
The site is a static build (ADR 0003). Several pages must be filterable and must work without JavaScript. A static host cannot answer
query strings.

## Options considered
1. Query-string filters handled by client JS only (fails REQ-1314).
2. Server-rendered filters on the API host (contradicts ADR 0003).
3. Pre-render one page per single-facet value, link to them from a filter panel, and add an optional JS form that combines facets client-side.

## Decision
Option 3. Routes: `/findings/<facet>/<value>/` for facets `type`, `state`, `claimed`, `verified` (incl. `unverified`), `target`, `finder`;
`/board/kind/<kind>/` and `/board/track/<track>/`; `/audit/page/<n>/`, `/audit/op/<op>/[page/<n>/]` (50 per page);
`/activity/<type>/` with Atom feeds `/activity.xml` and `/activity/<type>.xml`; `/leaderboards/<board>/<window>/` with boards
`overall`, the six REQ-911 tracks and `reviewers`, windows `all`, `30d`, `7d` (window end = snapshot time).
The combining form (`public/js/filter.js`) is hidden until JS runs.

## Consequences
Combined facets (for example type AND state) need JS. Page count grows linearly with facet values, which is acceptable at the REQ-1311 scale
for single facets.
