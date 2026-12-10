# Runbook: creating `main` and the phase-2 post-main checks

`main` does not exist until the owner creates it. The publisher on the build box never pushes `main`. This runbook
creates it from the final checkpoint, turns on the rulesets and the merge queue, publishes the first attested site,
and then runs the phase-2 checks that need `main`. Steps marked **OWNER** need an org owner (or a member of
`maintainers`) signed in to github.com or to `gh`. Run the shell steps on the admin box, from a fresh clone at the
checkpoint tag, with no coding agent attached.

```sh
REPO=shrincsnet/shrincs.review
BASE=https://staging.shrincs.review
CKPT=ckpt-<N>                                # the final checkpoint tag the owner approved
git clone https://github.com/$REPO.git shrincs && cd shrincs && git checkout "$CKPT"
SHA=$(git rev-parse "$CKPT^{commit}")
```

Before you start:
- `docs/runbooks/deploy-first-test.md` steps 1–5 are done. Staging serves, the bot's webhook is active, and the
  site-deployer runs every 5 minutes with pinned `trusted-roots.json` (with empty roots every deploy is rejected).
- `scripts/checkpoint-verify.sh "$SHA"` passed for this checkpoint. Its `BUILD-LOG.md` entry names it.
- Two test GitHub accounts that are **not** maintainers: one at tier T0 (new), one at T1 or higher.

## A. Create `main`

1. [ ] **OWNER** Set the repository variables first, because creating `main` starts the first `site` run
   (Settings → Secrets and variables → Actions → **Variables**. These are variables, never secrets.):
   `SITE_ORIGIN=https://staging.shrincs.review`, `CONTENT_REPO=$REPO`, `PLATFORM_REPO=$REPO`, and optionally
   `API_SNAPSHOT_URL=$BASE/api/v1/snapshot`.

   ```sh
   gh variable set SITE_ORIGIN -R $REPO -b https://staging.shrincs.review
   gh variable set CONTENT_REPO -R $REPO -b $REPO
   gh variable set PLATFORM_REPO -R $REPO -b $REPO
   gh variable list -R $REPO
   ```
2. [ ] **OWNER** Create `main` at the checkpoint commit. Either push it from the clone:

   ```sh
   git ls-remote --tags origin | grep "refs/tags/$CKPT"   # the ^{} (peeled) line, or the only line, is $SHA
   git merge-base --is-ancestor "$SHA" origin/build/2026-12-10 && echo on-build-branch
   git push origin "$SHA:refs/heads/main"
   ```
   If the checkpoint tag was never pushed, take the SHA from the approved `BUILD-LOG.md` entry, and check it the
   same way against `origin/build/2026-12-10`.

   or, in the GitHub UI, open the branch dropdown, view the tag `ckpt-<N>`, and use **Create branch: main from
   'ckpt-<N>'**. Then make it the default:

   ```sh
   gh repo edit $REPO --default-branch main
   gh api repos/$REPO --jq .default_branch          # main
   git ls-remote origin refs/heads/main             # $SHA
   ```
   Do this before step 5. Rulesets M and B2 act on whatever branch is the default.
3. [ ] The push starts `ci` (push to `main`) and `site` (push to `main`). Wait for both:

   ```sh
   gh run list -R $REPO -b main -L 5 --json workflowName,event,conclusion,headSha
   # ci: success; site: success, headSha = $SHA, event push
   gh release view site-current -R $REPO --json tagName,isPrerelease,assets --jq '{tagName, isPrerelease, assets: [.assets[].name]}'
   # {"tagName":"site-current","isPrerelease":true,"assets":["site-current.json","site.tgz","site.tgz.sigstore.json"]}
   gh release download site-current -R $REPO -p site-current.json -O - | jq .
   # {"sha":"$SHA","run_id":<run>,"digest":"sha256:<hex>"}
   gh release download site-current -R $REPO -p site.tgz -D /dev/shm --clobber
   gh attestation verify /dev/shm/site.tgz -R $REPO --signer-workflow $REPO/.github/workflows/site.yml --source-ref refs/heads/main
   # Verification succeeded
   ```
   If `site-publish` fails at the attestation step, the org lacks GitHub Enterprise Cloud for a private repo
   (`.github/apps/README.md`). Use `scripts/site/deploy-manual.sh` until that is fixed, and record it.
4. [ ] **OWNER** Accept the bot's new permission (Merge queues: Read, plus the `merge_group` event). Follow
   `.github/apps/README.md`, "Adding Merge queues to an already registered bot". Expected:
   `{"merge_queues":"read","merge_group":true}` from the check in that section.
5. [ ] **OWNER** Repo settings, then the rulesets: `infra/modules/github/README.md`, "Manual checklist", steps 1–8
   in order (or `enable_github = true` with the offline admin App, then do step 1 of the checklist by hand). The
   `site-current` release must exist before `T1-protected-tags-site-current` (step 3 above created it). If it is
   ever missing once T1 is on, a maintainer recreates it, because the workflow cannot:
   `gh release create site-current -R $REPO --target main --title site-current --prerelease --latest=false --notes "Rolling pointer; site-current.json names the commit."`
   Then re-run the `site` workflow.
6. [ ] (Optional) Set the deployer's rollback floor to this commit: `min_site_sha = "<SHA>"` in the tfvars. This is
   plan-visible as an in-place change of `module.web_host.aws_lambda_function.deployer` (environment). Apply it
   as a targeted change in the usual infra PR.
6a. [ ] **Pin the Sigstore trust roots (first PR on `main`).** The checkpoint ships
   `infra/lambdas/site-deployer/trusted-roots.json` with `{"roots": []}` (the build box can't reach GitHub), and
   the deployed site-deployer zip has the same empty file, so it rejects every release until this step is done.
   Check: `jq '.roots|length' infra/lambdas/site-deployer/trusted-roots.json` prints `0` before the pin and `2`
   after it (Sigstore public-good and GitHub). The unit test `site-deployer.test.ts` ("well-formed bundled trust
   roots") accepts both states: empty, or every root a Sigstore `TrustedRoot` giving at least one CA and one
   transparency log. Run `bun run test` on the branch before opening the PR.
   On the admin box, on a branch: run `deploy-first-test.md` §3.2 (`gh attestation trusted-root` → `jq -s`), commit
   with the three trailers, open the PR. It needs `shrincs-gate` and goes through the merge queue, so it doubles as
   the first maintainer merge. **OWNER** reviews and merges (CODEOWNERS on `infra/**`). Then, from a clean checkout
   of the merged commit: `bun run package` (§3.4), and
   `tofu plan -var-file=staging.tfvars -out roots.plan` in `infra/envs/prod`. Expect **only** in-place updates of
   the Lambda functions whose zip hash changed (at least `module.web_host.aws_lambda_function.deployer`,
   `source_code_hash`). **OWNER** approves, `tofu apply roots.plan`. The merge also starts a new `site` run, which
   the pinned deployer now accepts.
7. [ ] Within 5 minutes of the `site` run after step 6a, the site-deployer picks up the release:

   ```sh
   aws logs tail /aws/lambda/shrincs-review-site-deployer --since 30m | grep -E "site-deployer\.(deployed|rejected)"
   # site-deployer.deployed {"sha":"$SHA",...} once; later runs log nothing new (up to date)
   ```
   `rejected` with `code` `uploader`, `attestation`, `not-ancestor` or `below-floor` stops here. See
   `docs/runbooks/deploy-first-test.md` §6.2.

## B. Phase-2 post-main checks

8. [ ] **T0 / no-lease PR.** From the T0 test account's fork, open a PR on a branch `t/TASK-000001/1/FND-000001`
   (any task ID) with one commit that has the three trailers and a filled PR form, and no lease. Expected within a
   minute or two: `shrincs-gate` concludes **failure**, and its summary has `reasons:` including `no-lease` (and
   `tier-t0` for a T0 author). The PR is closed with that reason in the check output and no bot comment. No intake
   page appears:

   ```sh
   gh pr checks <n> -R $REPO                       # shrincs-gate  fail
   gh api repos/$REPO/commits/$(gh pr view <n> -R $REPO --json headRefOid --jq .headRefOid)/check-runs \
     --jq '.check_runs[] | select(.name=="shrincs-gate") | .output.summary'
   curl -s -o /dev/null -w '%{http_code}\n' $BASE/findings/FND-000001     # 404
   ```
9. [ ] **Leased PR through the merge queue.** As the T1+ account: device flow (`/join`), claim a finding task
   (`POST /api/v1/leases/next` or `/claim`), reserve the finding ID (`POST /api/v1/ids/reserve`), then open a PR from a
   fork on `t/<TASK-id>/<lease number>/<FND-id>`. The PR has one commit ending in
   `Agent: <tool>/<model>`, `Task: <TASK-id>` and `Signed-off-by: Name <email>`, and its form names the same IDs.
   Expected:
   - `shrincs-gate` **success** on the PR head. The `merge-queue` Lambda enqueues it (no human click). GitHub
     creates a `gh-readonly-queue/main/pr-<n>-<sha>` group. `shrincs-gate` **success** on the group commit (posted by
     hygiene on `merge_group`). `ci-merge-group` runs there too; it is informational.
   - The PR is merged by the queue: `gh pr view <n> -R $REPO --json state,mergeCommit` → `MERGED`.
   - `$BASE/findings/<FND-id>` returns 200 with `noindex` within 5 minutes of opening the PR.
   - If the enqueue fails with "Resource not accessible by integration", see ADR 5090 (Merge queues write).
10. [ ] **Squash trailers on `main`.**

    ```sh
    git fetch origin main
    git log -1 --format=%s origin/main              # <PR title> (#<n>)
    git log -1 --format=%B origin/main | git interpret-trailers --parse
    # Agent: <tool>/<model>
    # Task: <TASK-id>
    # Signed-off-by: Name <email>
    ```
    If the trailers are missing, the repo squash preset is not "Pull request title and commit details", or the
    queue doesn't use it (ADR 5092). Fix the setting and repeat step 9 with a new test PR. Never rewrite `main`.
11. [ ] **hygiene stops logging base-missing.** The repo now has a `main` base for every PR.

    ```sh
    aws logs filter-log-events --log-group-name /aws/lambda/shrincs-review-hygiene --filter-pattern base-missing \
      --start-time $(( $(date -d '<time of step 2>' +%s) * 1000 )) --query 'length(events)'
    # 0
    ```
12. [ ] Run the smoke checks and paste the output and the evidence above into the infra PR:

    ```sh
    bun run smoke -- --base $BASE
    bun run smoke -- phase-exit --phase 2 --post-main --finding <FND-id from step 9> --base $BASE
    # ... "0 failed: OK", then the post-main evidence list to tick by hand
    ```

## Rollback

Nothing here rewrites history. If `main` was created at the wrong commit **before any merge**, the owner deletes
the branch (Ruleset M blocks deletion: disable M first) and repeats step 2. After a merge, fix forward with a PR.
Turning the merge queue off (Ruleset M → remove "Require merge queue") stops automated merges without touching
`main`.
