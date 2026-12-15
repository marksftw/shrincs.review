# 0022 — Platform brand assets in the size and location policy

Status: ACCEPTED (owner request, session 9b, 2026-12-11)
Date: 2026-12-11
Spec references: 01 REQ-771 (file sizes, images only for explainer modules), REQ-753 (platform PRs need a human
maintainer); session 8 brand work (`scripts/brand/generate.ts`, `site/brand/SHA256SUMS`); PR #91 (`89c4046`)

## Context
`shrincs-gate` flagged `size.image-location` on PR #91 for the five generated brand files (`site/brand/og.svg`,
`site/public/og.png`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`). REQ-771 allows images only under
`explainer/`. That rule targets contributor content; the brand files are platform code, generated and checksummed.

## Decision
- `policy/paths.yaml` gains `platform_brand_assets`: an exact path → byte cap map. The paths are exactly those in
  `site/brand/SHA256SUMS`; the caps are about twice the current sizes and never above 100 KiB.
- `checkFileSizes` skips the image-location rule for a listed path only when the PR is a platform PR from a
  maintainer branch (`m/<area>`). The file must then be within its cap (`size.brand-asset`). Globs are not allowed.
- Every other PR (task, review, withdrawal, amendment, proposal, orchestrator) keeps REQ-771 unchanged, also for the
  same paths. A contributor PR touching `site/**` also still fails `paths.not-allowed`.
- Adding or renaming a brand asset means changing the generator, `SHA256SUMS` and this list together; a test checks
  that the list equals `SHA256SUMS` and that every file is within its cap.

## Consequences
The gate reads policy from `main`, so the PR carrying this change is still judged by the old rule; the owner merges it
with the documented Ruleset M bypass (`docs/runbooks/creating-main.md` C.1). Later brand-only PRs pass the gate.
