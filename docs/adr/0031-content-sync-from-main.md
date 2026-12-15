# 0031 — Content sync from main: the API host imports every merge within minutes

Status: ACCEPTED (owner decision, session 14: "the API never sees new merges" is root cause A)
Date: 2026-12-11
Spec references: REQ-301 (task import), ADR 5010 (host release layout, "planned sync"), ADR 0030 (operator controls).

## Context
`CONTENT_ROOT=/opt/shrincs/current/content` is the repo content baked into the release tarball. The API imported it at
startup and, on a `push` to main, re-imported **the same tarball content**. In production `task.import` and
`task.synthesize` happened only at the two installs (2026-12-10 16Z, 2026-12-11 02:52Z). Between releases no review
slots were synthesized for merged work, no outcomes derived, no points posted and no tiers changed.

## Decision
1. **Fetch main into a versioned directory outside the release.** `api/src/contentsync.ts`: on a `push` to
   `refs/heads/main` (the webhook forwards `after`) and on a fallback timer (`CONTENT_SYNC_INTERVAL_SECONDS`,
   default 150), the API resolves the commit (GitHub REST `commits/<sha|main>`, ETag-conditional for the timer) and
   downloads `tarball/<sha>` (redirects to `codeload.github.com`) of the public `CONTENT_REPO` into
   `CONTENT_STATE_DIR/<sha>/` (default `/var/lib/shrincs/content`). Reads only; an optional read token is
   `GITHUB_APP_READ_TOKEN`.
2. **Verify** before use: one top directory whose name ends in a prefix of the expected SHA; `config/project.json`
   present; `loadPolicy` and `loadRepo` (the checker's own loaders, which throw on malformed front matter) accept it.
   A commit older than the current one (out-of-order pushes) is skipped.
3. **Import, then swap.** `ctx.policy` and `ctx.repoRoot` move to the new directory and `importRepo` runs; only after
   it succeeds are `current -> <sha>` (symlink + rename) and `state.json` (tmp + rename) replaced. On any failure the
   context is restored, the last good content stays, and the API logs `ALERT content-sync-failed {...}` and audits
   `content.sync` / `failed`. Policy changes merged to main (e.g. `policy/*.yaml`) take effect at the same time.
   One run at a time; a push during a run is queued (coalesced). The last three commits are kept on disk.
4. **Boot.** The API (and `hostctl`, so `shrincs-admin reimport` and the export) boots from the synced content only
   when its commit date is strictly newer than the release's (`release.json` now records `git_commit_date`);
   otherwise from the release. It then syncs to the latest main at once. A release without a date counts as newer.
5. **Egress.** `codeload.github.com` joins `infra/modules/egress-proxy/allowlist-api.txt` (`api.github.com` and
   `github.com` were already there).
6. `CONTENT_SYNC=0` turns it off (tests, dev, emergency); the push handler then re-imports in place as before.

## Consequences
- Merges reach the API in seconds (webhook) or at most ~2.5 minutes (timer): review slots, outcomes, points and tier
  re-checks follow every merge, not every release.
- The API now executes `tar` on content it fetched from the public repo (GNU tar refuses absolute and `..` paths).
- No CloudWatch alarm watches the API host journal yet; the `ALERT content-sync-failed` marker and the
  `content.sync` audit entries are the signal until one does.
- Unauthenticated GitHub REST is 60 requests/hour per IP; the timer uses conditional requests (304s are free).
