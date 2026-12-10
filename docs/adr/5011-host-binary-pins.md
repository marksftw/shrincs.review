# 5011 — Pinned binaries for the API host (Bun, Litestream)

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A (stack C37), §2.3 G (Litestream), §7.3 (supply chain on the admin box)

## Context
The host needs the Bun runtime (arm64) and Litestream. Only the npm registry is reachable from the build
environment; GitHub release assets are not.

## Decision
`infra/host/pins.json` pins:
- Bun 1.4.5 from npm `@oven/bun-linux-aarch64@1.4.5`: the registry SRI integrity (sha512), the tarball sha256 and
  the sha256 of `package/bin/bun`. All three were recomputed locally on 2026-12-10 from a `npm pack` download.
- Litestream 0.3.13 arm64 release asset: version, asset name, official release URL, sha256 — marked **UNVERIFIED**
  (value not filled in). The packager takes `--litestream <path>` or `--download-litestream` and refuses to build
  when the sha256 pin is not a 64-hex digest or does not match.

## Consequences
- The first host build is blocked until the owner confirms the Litestream digest against the upstream checksums
  file (and confirms the 0.3 config keys in `litestream.yml.tmpl`, or moves the pin and template to a newer major).
- Upgrading Bun means updating all three Bun values together.
