# 1005 — PR hygiene check details

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §7.2, REQ-541, REQ-563, REQ-701, REQ-711, REQ-753, REQ-755, REQ-771, REQ-1218; policy/paths.yaml

## Decision
- Branch `<lease-number>` may be digits or `LSE-` + digits; it is normalised to `LSE-` plus 6 digits when compared with the form.
- Trailers are the last paragraph of the single commit; it must contain exactly one `Agent: <tool>/<model>`, exactly one `Task:` and at least one `Signed-off-by: Name <email>`. `t/` branches must name the branch's task (or `none` for T2+ lease-free graph curation, passed in by the caller); other non-orchestrator branches use `Task: none`.
- Maintainer (`m/`) titles are free; orchestrator titles must name the branch run ID.
- Path globs for findings and reviews are narrowed to the PR's own `FND-`/`REV-` IDs. Deleting `.md` records is refused in record PRs.
- Platform paths = root files + `policy/paths.yaml` `platform` + REQ-701's `proofs/**/lakefile*`, `lean-toolchain`, `flake.*`. `tasks/`, `leads/`, `baseline/` and `orchestrator/**` branches are approval-gated (REQ-755).
- Binary detection uses an extension list unless the caller supplies `binary`. Images (`policy/paths.yaml` `image_types`) are only allowed under `explainer/`.
- REQ-1218 runs on PR titles, bodies and commit messages, not on file contents (mentions in committed files do not notify). Only `issues` and `pull` URLs of upstream orgs are rejected, as the text says.
