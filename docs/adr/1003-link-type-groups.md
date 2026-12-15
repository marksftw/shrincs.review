# 1003 — Link-type groups, families and required links

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §11.3, §11.4, REQ-1101–1103; policy/link-types.yaml

## Context
`policy/link-types.yaml` uses the groups `any`, `any-content`, `same`, `same-family` and `url` without defining them.

## Decision
- `any`: every node type. `same`: target type equals source type. `url`: an http(s) URL (only `cites` allows it).
- `any-content`: all node types except process records (`task`, `review`, `decision`, `coverage`) and `baseline-pin`.
- `same-family` (`part-of`): spec-section → spec-section or baseline-pin (a root SPC is part of its PIN-); code-location → code-location, implementation or baseline-pin; implementation → implementation or baseline-pin; all others → same type.
- Wrong end (REQ-1103): a link that fails the type rule as declared but would pass if declared on the other end is reported as `link.wrong-end`; otherwise `link.type-mismatch`. Duplicate detection is on the semantic `(type, source, target)` triple, so a link declared on both ends is reported once as `link.duplicate`.
- Required links: decisions satisfy "about its subject" through their REQ-413 `subject` field; an explicit `about` link, if present, must name that subject. Implementations satisfy "a PIN-" through `pins[]` or any link to a PIN-. Code locations need `part-of` an implementation (or a code-location); `implements` "when known" is not enforced.

## Consequences
Groups live in code (`checker/src/links.ts`), not policy; moving them into `link-types.yaml` is a later platform PR.
