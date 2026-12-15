# 3002 — How IMP- nodes link to their PIN

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §11.3, §11.4 ("implementation must link to a PIN-"), REQ-1101; policy/link-types.yaml

## Context
§11.4 requires an implementation node to link to a `PIN-`, but no §11.3 link type lists implementation → baseline
pin: `about` starts only at findings, reviews, graveyard, tasks and decisions; `implements` targets spec sections or
implementations.

## Options considered
1. `cites` (any → any). 2. `depends-on` (any → any, acyclic). 3. Add a new link type (needs a policy PR).

## Decision
`cites`, with a note, plus the required `pins` front-matter entry pointing at the same pin. `depends-on` would
wrongly suggest the code needs the pin to hold. IMP- nodes also carry `implements SPC-shrincs-md`.
For implementations whose pin lists no paths (docs/02 gives none), the pin reference uses path `.` and a
`tree/<full-commit>/` permalink; IMP-libshrincs cites the listed `proof/theorem.v`.

## Consequences
The checker should accept `cites` (or `pins`) as satisfying the §11.4 rule for implementations.
