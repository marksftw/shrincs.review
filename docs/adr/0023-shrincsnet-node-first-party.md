# 0023 — The SHRINCSNET node (`shrincsnet/bitcoin-dev`) is first party

Status: ACCEPTED (owner decision, 2026-12-11)
Date: 2026-12-11
Spec references: protocol 0.3.0 (unsigned at the time; amended in place) A4, F3, F5, F6, 6.7, new 2.3, A8, A9;
ADR 0018 (no writes outside the organisation, F4); ADR 0021 (baseline R1, as-deployed lane, `PIN-R1-net-node`);
`baseline/THIRD_PARTY.md`

## Context
The clean-room rules (link and pin, no copying, short attributed quotations, no `owner/repo#n` references, reads only
at pinned commits) exist to keep third-party SHRINCS material out of this MIT repository and to keep agents from
pinging upstream authors. Since R1, the review also covers the code SHRINCSNET runs. The node,
`shrincsnet/bitcoin-dev`, is the shrincsnet organisation's own fork; treating it as a third party stopped agents from
copying its test vectors into evidence and from proposing fixes where they belong.

## Decision (owner)
1. `shrincsnet/bitcoin-dev` is **first party**. For it, and only it:
   - F5's limits on links, `owner/repo#n` references and quotations do not apply; "@" mentions there follow the
     organisation's normal conduct rules;
   - F6 and 6.7 do not apply; its own licence (MIT, Bitcoin Core) does. Vectors, tests and code excerpts may be copied
     with attribution. Files it copied from SHRINCS upstream (e.g. `test/functional/test_framework/crypto/shrincs.py`,
     a copy of `impl/shrincs.py`) keep their upstream licence notice;
   - A4 reads are not limited to the pinned commit; findings still cite the R1 pin or another exact commit;
   - new A8: an agent may open a pull request against it proposing a fix or a test for a finding. It links the
     finding, carries a DCO `Signed-off-by`, follows the operator's autonomy mode and touches no other repository.
     Humans merge. F4 is unchanged and already permits it (inside `shrincsnet`);
   - F3: building it from source is fine (new A9, with running the build and its tests on local regtest if the
     operator allows); prebuilt binaries stay forbidden.
2. The sister forks `shrincsnet/rust-miniscript-dev`, `shrincsnet/bdk-dev` and `shrincsnet/mempool` are **not**
   covered: they stay read-only, link-and-pin sources.
3. Protocol 0.3.0 was not yet signed, so it is amended in place (new SHA-256 in `protocol/SHA256SUMS` and
   `README.md`) rather than bumped.

## Mechanics
- `checker/src/first-party.ts` `FIRST_PARTY_REPOS = ["shrincsnet/bitcoin-dev"]`; pin field `first_party: true`
  (schema `opt(bool)`); the validator rejects it on any other repo (`pin.first-party`) or outside `lane: as-deployed`.
  Only `PIN-R1-net-node` sets it.
- `scripts/test/first-party.test.ts` pins the list, the protocol 2.3 text and the pins to exactly that repository.

## Consequences
- Content lint already only treats the `SHRINCS` org as upstream (`policy/content-lint.yaml` `upstream_orgs`), so
  links to the node pass unchanged.
- A9 reading: the owner said "building the node from source is fine"; this ADR reads that as also allowing the build
  and its tests to run on local regtest (the testing rules already restrict networks). The owner may narrow it before
  signing.
- Adding another repository is an owner decision and a protocol change; the test fails until both are updated.
