# 0006 — Owner's numeric GitHub ID in the maintainer roster

Status: ACCEPTED (owner, 2026-12-10), with the owner decision below
Date: 2026-12-10
Spec references: C20, REQ-201, REQ-206, C34 (`Rob1Ham/shrincs.review` is the pre-transfer repo)

## Context
The roster must key the sole initial maintainer by numeric GitHub ID (REQ-201). The spec gives the login only
implicitly (C34). The build environment's commit identity uses the GitHub no-reply address form `<id>+<login>@…`,
which encodes the numeric ID.

## Options considered
1. Leave the ID empty until the owner fills it in (breaks validation of numeric-ID keys).
2. Use the ID encoded in the no-reply commit address, marked unverified.

## Decision
Option 2: `governance/maintainers.yaml` lists login `Rob1Ham` with id `6456095` and `unverified: true`. The owner
confirms or corrects it by PR.

## Consequences
If wrong, maintainer-only checks would key on the wrong account until corrected; nothing is deployed in this session.

## Owner decision 2026-12-10
`Rob1Ham`, numeric ID 6456095, is confirmed as the sole maintainer. The `unverified` flag is dropped from `governance/maintainers.yaml`. CODEOWNERS names `@Rob1Ham` until a maintainers team exists (ADR 0010).
