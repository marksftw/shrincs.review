# 5051 — Site deploy mechanics (state, progression, unpacking, sync, invalidation)

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A, T-25, REQ-1303; owner decision "site-deployer Lambda (S3 site prefix + CloudFront invalidations only)"

## Context
03 §2.3 A says the deployer verifies the attestation, enforces ancestor-SHA progression, syncs to the S3 `site/`
prefix and invalidates CloudFront HTML paths. Everything below that line was left open.

## Decision
- **Release format** (written by `site-publish`, read by the deployer): one rolling release `site-current` with
  `site.tgz`, `site.tgz.sigstore.json` (the attestation bundle) and `site-current.json`
  `{"sha": "<40-hex>", "run_id": <int>, "digest": "sha256:<64-hex>"}`. The pointer is uploaded last. The
  deployer cross-checks pointer digest = tarball digest = attested subject, pointer sha = certificate source
  commit, pointer run_id = certificate run, so a half-updated release is rejected, never half-deployed.
- **State:** `<SITE_PREFIX>_deploy/state.json` `{sha, run_id, digest, deployed_at, files: {path: sha256}}`,
  written last, with `If-Match` on the previous ETag (create-only the first time). `_deploy/` is reserved:
  archives may not contain it and stale-object deletion skips it. It is publicly readable through CloudFront,
  which is fine (it holds only public build facts).
- **Progression:** with a previous state, the GitHub compare API must report the new sha `ahead` of the
  deployed sha; `behind`, `diverged` and `identical` (with a different digest) are rejected. Same sha and digest is
  a no-op. `site-publish` applies the same forward-only check before it moves the pointer.
- **Unpacking:** in memory; gunzip output capped (`maxOutputLength`); caps of 100 MiB compressed, 512 MiB
  unpacked, 64 MiB per file, 20,000 files, 512-byte paths. Only regular files and directories; links, devices
  and FIFOs are rejected; paths must be relative, without `..`, `.`, empty segments, backslashes or control
  characters; duplicates rejected; pax `path` and GNU long names are validated the same way.
- **Sync:** upload only objects whose sha256 changed versus the state manifest, non-HTML first and HTML last,
  then delete stale keys under the prefix. Every key is `SITE_PREFIX + path`; `SITE_PREFIX` must be a plain
  relative prefix ending in `/` and may not be or sit inside `data/`, so `data/` is never written or deleted.
- **Headers:** content type by extension. `Cache-Control`: HTML `public, max-age=60, must-revalidate`;
  `_astro/*` (Astro content-hashed bundles) `public, max-age=31536000, immutable`; everything else
  `public, max-age=300`. Security headers stay a CloudFront response-headers policy (03 §2.3 A).
- **Invalidation:** paths for changed or deleted HTML files only (`/x/index.html` → `/x/`, `/x`,
  `/x/index.html`; `/a.html` → `/a.html`, `/a`). Above 1,000 paths, one `/*` (cache eviction only; it
  writes nothing). Caller reference `site-<sha>-<run_id>`.
- **Errors:** verification, progression, pointer and unpack failures return `{outcome: "rejected"}` (logged
  for an alarm; retrying can't help). Infrastructure errors throw so Lambda retries.
- **Trigger:** EventBridge schedule (suggested every 5 minutes) or a manual invoke, reserved concurrency 1.

## Consequences
- Pages built for the old commit can briefly link to deleted hashed assets until their HTML cache expires
  (≤60 s plus invalidation time). Acceptable for a static site.
- The content export that §2.3 A puts under S3 `data/content/*` is **not** published by this deployer (it never
  writes `data/`). Today's build emits `data/index.html`, `data/content-manifest.json` and `data/content/*`
  inside `site/dist`; they land under `site/data/` and are only reachable if CloudFront sends `/data/*` there.
  Open item for the lead/infra: either route `/data/content*` and `/data/` to the site prefix, or add a
  separate, narrowly scoped publisher for `data/content/*`.
- The Lambda needs `broker-deployer` (contents:read on the bot App) pre-launch, `s3:GetObject/PutObject/
  DeleteObject/ListBucket` on `site/*` only, and `cloudfront:CreateInvalidation` on the one distribution.
