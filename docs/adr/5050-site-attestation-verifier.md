# 5050 — Minimal Sigstore verifier for the site attestation

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A (static site build & publish), §2.3 E, T-25, T-24, A-08; owner decision "site-deployer Lambda"

## Context
`site-deployer` must verify the GitHub Artifact Attestation of `site.tgz` before it writes the S3 `site/`
prefix: `signer_workflow` = `.github/workflows/site.yml`, `refs/heads/main`, the configured repo, issuer
`https://token.actions.githubusercontent.com`, the DSSE signature, and the certificate chain against pinned
Sigstore roots. The spec does not choose a library. The deployer may only use `contents:read` and must run
without network access to Sigstore services (it is a Lambda behind the egress allow-list).

## Options considered
1. `sigstore` / `@sigstore/verify` from npm, pinned exactly. Complete (SCTs, inclusion proofs, checkpoints),
   but adds a dependency tree to the root lockfile (outside this package's file scope), and its default
   trust material comes from TUF fetches, which a network-free Lambda would have to replace anyway.
2. `gh attestation verify` in the Lambda. Needs the `gh` binary and network; rejected.
3. A minimal verifier on `node:crypto` only (chosen).

## Decision
`infra/lambdas/site-deployer/attestation.ts` implements, fail-closed:
- Leaf certificate: not a CA, has the `codeSigning` EKU, chains (issuer name + signature + CA flag + validity)
  through a pinned `certificateAuthorities` chain to a self-signed root, at the verified signing time.
- At least one **verified timestamp** inside the leaf's 10-minute validity: an RFC 3161 token signed by a pinned
  `timestampAuthorities` signer whose imprint covers the DSSE signature (GitHub's instance, used for private
  repos), or a Rekor inclusion promise (signed entry timestamp) from a pinned `tlogs` key whose `dsse` body
  binds this payload hash, signature and certificate (public-good, used for public repos).
- DSSE: PAE(`application/vnd.in-toto+json`, payload) verified with the leaf key.
- Fulcio identity from the certificate (SAN URI and the 1.3.6.1.4.1.57264.1.x extensions): issuer; build
  signer URI and build config URI = `https://github.com/<PLATFORM_REPO>/<WORKFLOW_PATH>@refs/heads/main`;
  source repository; source ref `refs/heads/main`; source commit = `sha` in `site-current.json`; runner
  `github-hosted`; trigger `push` or `workflow_dispatch`; run invocation URI = `run_id` in `site-current.json`.
- Statement: in-toto v1, predicate `https://slsa.dev/provenance/v1`, a subject `site.tgz` whose sha256 equals the
  downloaded tarball's digest, and matching workflow parameters / resolved commit in the predicate.

Trust roots are the Sigstore `TrustedRoot` JSON documents, bundled as `trusted-roots.json` (`{"roots": [...]}`).
**Owner action:** run `gh attestation trusted-root` on the admin box, review, and paste each line into `roots`.
Until then every deploy is rejected. Root rotation is a reviewed PR to that file (CODEOWNERS on `infra/**`).

Tests build their own CA, TSA and log key in-process (`infra/lambdas/test/site-deployer.test.ts`).

## Consequences
- Not implemented: SCT (CT log) verification on the leaf, Rekor Merkle inclusion proofs/checkpoints (the
  signed entry timestamp alone is accepted), and Rekor entry kinds other than `dsse`. The chain, timestamp,
  signature and identity checks above are what stop a forged or replayed release.
- UNVERIFIED against real GitHub output (no GitHub access here): the exact bundle shape that
  `actions/attest-build-provenance` v4.2.2 emits for a private repo in GitHub Enterprise, the Fulcio extension
  values (`github-hosted`, `push`, the run-invocation URI form), the Rekor `dsse` body layout, and the
  certificate validity/EKU of GitHub's Fulcio. The first real release must be verified with
  `gh attestation verify site.tgz --repo shrincsnet/shrincs.review --signer-workflow shrincsnet/shrincs.review/.github/workflows/site.yml`
  **and** with this verifier before the deployer is enabled.
- If the gaps matter later, switch to option 1 behind the same `verifyAttestation` signature.
