# First test deployment: `https://staging.shrincs.review`

This runbook is for the **operator on the admin machine**. It deploys the base platform (static site, Task API host,
egress proxy, webhook path, hygiene, merge-queue, reconciler, sweeper, site-deployer) and serves **only**
`staging.shrincs.review` and `artifacts.shrincs.review`. It does **not** touch the apex or `www`, which still point at
Squarespace (owner decision 8). The runner fleet and the orchestrator stay off (`enable_runner_fleet = false`,
`enable_orchestrator = false`).

Conventions:
- **OWNER** marks an owner action. The owner does it in a browser or by hand. Never hand it to an agent.
- Run every command from a fresh clone of the repository at the latest `ckpt-*` tag, in a shell with **no coding
  agent** attached, inside an MFA-backed `aws sso login` session (03 §3.3, Q-I14).
- `$REPO=shrincsnet/shrincs.review`, `$ACCOUNT=097610387654` (or the dedicated member account), region `us-east-1`.
- Secret values only ever pass through `/dev/shm` (tmpfs). Delete them right after use. They never go into tfvars,
  state, shell history or the repository.
- Stop at any failed check, and fix forward by PR. Don't edit infrastructure by hand in the console.

Time: about 2–3 hours, plus waiting for ACM validation and CloudFront propagation (15–30 minutes each).

---

## 0. Prerequisites (once)

| # | Who | Action |
|---|---|---|
| 0.1 | OWNER | Approve installing OpenTofu on the admin machine and approve each apply (03 §5.1 action 1) |
| 0.2 | OWNER | Set up an IAM Identity Center user with MFA for apply sessions (action 14) |
| 0.3 | OWNER | Choose the alert and CAA `iodef` email address (action 12) |
| 0.4 | OWNER | The org `shrincsnet` exists, 2FA required, base permission Read, and `$REPO` exists with `main` |

Tools on the admin machine, at these exact versions: OpenTofu **1.13.11**, Bun **1.4.5**, AWS CLI v2, `git`, `jq`,
`curl`, `sha256sum`, `unzip`, and `gh` (only for step 6.1, logged in as the owner, read-only use).

```sh
tofu version            # OpenTofu v1.13.11
bun --version           # 1.4.5
aws sso login --profile shrincs-apply && export AWS_PROFILE=shrincs-apply
aws sts get-caller-identity   # must be the SSO role, not the instance role
git clone https://github.com/$REPO.git shrincs && cd shrincs
git checkout ckpt-<N>          # the latest checkpoint tag
bun install --frozen-lockfile
bun run check                  # optional but recommended: the full suite (about 1 minute)
```

## 1. Phase 0: bootstrap (once per account)

```sh
cd infra/bootstrap
tofu init
tofu plan -var alert_email=<owner address> -out bootstrap.plan
```

Review the plan. It should contain the state bucket, the CloudTrail trail with a compliance Object-Lock bucket,
budgets, EBS default encryption, IMDS defaults, GuardDuty, Access Analyzer and the `shrincs-review-ec2-phase1`
policy. Nothing else.

```sh
tofu apply bootstrap.plan
tofu output                                  # note state_bucket
```

Move the bootstrap state into the bucket. Uncomment the `backend "s3"` block in `infra/bootstrap/versions.tf`, check
that its `bucket` equals `tofu output -raw state_bucket` (and equals `infra/envs/prod/backend.tf`; both are marked
UNVERIFIED for the account ID), then:

```sh
tofu init -migrate-state
cd ../..
```

| # | Who | Action |
|---|---|---|
| 1.1 | OWNER | Confirm the SNS and Budgets email subscriptions (open the emails) |
| 1.2 | OWNER | From the management account: org CloudTrail and the SCP guardrails of 03 §3.3 (action 13) |
| 1.3 | OWNER | Attach `shrincs-review-ec2-phase1` to the admin box role and detach `shrincs-review-ec2-admin-use1` (only after 0.2 works) |

## 2. GitHub Apps (OWNER, before the first prod plan)

A precondition stops the prod plan while an enabled broker has no App ID, so the bot App must exist first.

1. **OWNER** Register `shrincs-review-login` and `shrincs-review-bot` from `.github/apps/*.json`, following
   `.github/apps/README.md`. Use `staging.shrincs.review` for `SITE_HOST`. For the bot, leave the webhook
   **inactive** for now and use a placeholder URL. The real function URL comes in step 5.4.
2. **OWNER** On the login App, turn on Device flow and keep user-token expiry on.
3. **OWNER** Install the bot on `$REPO` only. Note the installation ID (`https://github.com/organizations/shrincsnet/settings/installations/<id>`).
4. Keep in `/dev/shm` (mode 0600) until step 4: the bot `pem`, the bot `webhook_secret`, and the login App's
   `client_secret`. Note the non-secret IDs: login `client_id`, bot App ID and installation ID.
5. The orchestrator App is not needed for this deploy (`enable_orchestrator = false`).

## 3. Build the artifacts

### 3.1 Pin Litestream (one time, then commit by PR)

The packager refuses to build the host release until the Litestream checksum in `infra/host/pins.json` is verified
(ADR 5011).

```sh
cd /dev/shm
curl -fsSLO https://github.com/benbjohnson/litestream/releases/download/v0.3.13/litestream-v0.3.13-linux-arm64.tar.gz
# Get the release's published checksums from the official release page and compare:
sha256sum litestream-v0.3.13-linux-arm64.tar.gz
cd -
```

Check that the asset name, version and URL in `pins.json` match the official release. Put the hex digest in `sha256`
and record the date and source in `verified`. Open a PR with the change. The owner reviews `infra/**` (CODEOWNERS).

### 3.2 Package

```sh
bun run package -- --litestream /dev/shm/litestream-v0.3.13-linux-arm64.tar.gz
ls dist/lambda/            # broker, dispatcher, hygiene, merge-queue, orchestrator, reaper, reconciler,
                           # result-collector, site-deployer, sweeper, webhook-ingest (.zip) + manifest.json
cat dist/api-host/manifest.json
VERSION=$(jq -r .version dist/api-host/manifest.json)
SHA=$(cut -d' ' -f1 dist/api-host/api-host-$VERSION.tar.gz.sha256)
echo "$VERSION $SHA"
```

The packager also downloads the Bun 1.4.5 arm64 binary from the npm registry and checks it against the pinned
integrity. It refuses to continue on any mismatch.

## 4. Phase 1, part A: buckets and secret containers, then fill them

```sh
cd infra/envs/prod
cp staging.tfvars.example staging.tfvars     # gitignored; never commit it
```

Edit `staging.tfvars`: set `alert_email`, `caa_iodef_email`, `api_release_version = "<VERSION>"`,
`api_release_sha256 = "<SHA>"`, `github_login_client_id`, `bot_app_id` and `bot_installation_id`. Leave
`vpc_origin_service_sg_id = ""` for now. Check that `site_hostnames = ["staging.shrincs.review"]` and `launch = false`.

```sh
tofu init
tofu apply -var-file=staging.tfvars \
  -target=module.web_host.aws_s3_bucket.artifacts \
  -target=module.web_host.aws_secretsmanager_secret.host \
  -target=module.github_app_broker.aws_secretsmanager_secret.internal_hmac \
  -target=module.github_app_broker.aws_secretsmanager_secret.webhook
ART=$(tofu output -raw artifacts_bucket)
aws s3 cp ../../../dist/api-host/api-host-$VERSION.tar.gz "s3://$ART/releases/api-host/$VERSION.tar.gz"
tofu output -json secret_containers | jq .
```

Fill each container from tmpfs. Never pass a value on the command line:

```sh
umask 077
openssl rand -hex 32 | tr -d '\n' > /dev/shm/internal-hmac
openssl rand -hex 32 | tr -d '\n' > /dev/shm/address-hash-key
openssl rand -hex 32 | tr -d '\n' > /dev/shm/bot-request-key
# /dev/shm/github-client-secret  <- login App client_secret (step 2.4), no trailing newline
# /dev/shm/github-webhook-secret <- bot App webhook_secret (step 2.4), no trailing newline
S=$(tofu output -json secret_containers)
for k in internal-hmac address-hash-key bot-request-key github-client-secret github-webhook-secret; do
  aws secretsmanager put-secret-value --secret-id "$(echo "$S" | jq -r --arg k "$k" '.[$k]')" \
    --secret-string "file:///dev/shm/$k"
done
shred -u /dev/shm/internal-hmac /dev/shm/address-hash-key /dev/shm/bot-request-key /dev/shm/github-client-secret
# keep /dev/shm/github-webhook-secret only until step 5.4, then delete it
```

## 5. Phase 1, part B: everything else

### 5.1 Plan, review, apply

```sh
tofu plan -var-file=staging.tfvars -out prod.plan
tofu show -no-color prod.plan > /dev/shm/prod-plan.txt
grep -nE 'aws_route53_record' /dev/shm/prod-plan.txt
```

Review the plan, and stop if any of these fails:
- No `aws_route53_record` has the name `shrincs.review` or `www.shrincs.review`. Only `staging`, `artifacts`, their
  CAA records and the ACM `_…` validation names appear.
- There is no `aws_route53_zone` resource (the zone is a data source).
- The API host has `associate_public_ip_address = false` and is in the private subnet. Its security group has no
  `0.0.0.0/0` ingress.
- No `module.runner_fleet` or `module.orchestrator` resources.

Paste the plan summary into the infra PR. **OWNER** approves. Then:

```sh
tofu apply prod.plan
```

The ACM certificate validates through DNS in the existing zone (5–30 minutes). CloudFront takes 10–20 minutes.

### 5.2 Allow the CloudFront VPC origin into the API host

AWS creates the `CloudFront-VPCOrigins-Service-SG` group with the VPC origin. Add it to the tfvars and apply again:

```sh
aws ec2 describe-security-groups --filters Name=group-name,Values=CloudFront-VPCOrigins-Service-SG \
  --query 'SecurityGroups[0].GroupId' --output text
# put the ID in staging.tfvars: vpc_origin_service_sg_id = "sg-..."
tofu plan -var-file=staging.tfvars -out prod2.plan   # expect only the ingress rule
tofu apply prod2.plan
```

### 5.3 API host comes up

The host boots from stock Ubuntu 24.04 arm64. cloud-init installs the pinned packages through the proxy, fetches
`releases/api-host/<VERSION>.tar.gz`, checks its sha256 and runs `host/install.sh`.

```sh
API=$(tofu output -raw api_host_instance_id)
aws ssm start-session --target "$API"
#   sudo cloud-init status --long          -> status: done
#   systemctl status shrincs-api litestream shrincs-snapshot.timer shrincs-export.timer
#   curl -s localhost:8080/healthz
#   exit
```

If cloud-init ran before the secrets existed, or the API failed to start, run
`sudo systemctl restart shrincs-api` in the session.

### 5.4 Webhook and keys

1. Read the webhook URL. It is deliberately not a tofu output, and it never goes into the repo or a public PR:
   `aws lambda get-function-url-config --function-name shrincs-review-webhook-ingest --query FunctionUrl --output text`.
2. **OWNER** In the bot App settings: set that URL, set the webhook secret (`/dev/shm/github-webhook-secret`) and
   activate the webhook. Then `shred -u /dev/shm/github-webhook-secret`.
3. **OWNER + operator** Import the bot private key into KMS (`tofu output app_key_ids`), following
   `infra/docs/runbooks/key-rotation.md` steps 2–4. Then `shred -u /dev/shm/*.pem`, and the owner deletes the
   downloaded file on their machine.
4. Check that a broker mints a token. Only the token's expiry and permissions are printed, never the token:
   ```sh
   aws lambda invoke --function-name shrincs-review-broker-hygiene --payload '{"action":"token"}' \
     --cli-binary-format raw-in-base64-out /dev/shm/t.json >/dev/null
   jq '{expires_at, permissions}' /dev/shm/t.json; shred -u /dev/shm/t.json
   ```

## 6. Site: build, attest, deploy

### 6.1 Pin the Sigstore trust roots (one time, by PR)

The site-deployer rejects every deploy until `infra/lambdas/site-deployer/trusted-roots.json` holds the trust roots
(ADR 5050).

```sh
gh attestation trusted-root > /dev/shm/trusted-root.jsonl   # GitHub's documented command; one JSON root per line
jq -s '{roots: .}' /dev/shm/trusted-root.jsonl > infra/lambdas/site-deployer/trusted-roots.json
```

Commit by PR. After merge, re-run `bun run package -- --lambdas-only` and `tofu apply -var-file=staging.tfvars`.
This updates the deployer zip, because `source_code_hash` changes.

### 6.2 Repository variables (OWNER, repo Settings → Variables → Actions)

| Variable | Value |
|---|---|
| `SITE_ORIGIN` | `https://staging.shrincs.review` |
| `CONTENT_REPO`, `PLATFORM_REPO` | `shrincsnet/shrincs.review` |
| `API_SNAPSHOT_URL` | `https://staging.shrincs.review/api/v1/snapshot` |

No secrets and no cloud credentials are configured in GitHub (03 §2.3 D).

### 6.3 Publish and deploy

1. **OWNER** Merge the checkpoint to `main` (or run the `site` workflow on `main`). `site.yml` builds with a
   read-only token, and `site-publish` attests `site.tgz` and updates the `site-current` release.
2. The `site-deployer` Lambda runs every 5 minutes, and also when webhook-ingest sees the completed `site` workflow.
   It verifies the attestation (workflow `.github/workflows/site.yml`, `refs/heads/main`, repo `$REPO`), checks that
   the SHA is ahead, syncs `site/` and invalidates the HTML paths. Watch it with
   `aws logs tail /aws/lambda/shrincs-review-site-deployer --follow`. Expect `site-deployer.deployed`.
3. Cross-check the attestation independently: `gh release download site-current -R $REPO -p site.tgz -D /dev/shm &&
   gh attestation verify /dev/shm/site.tgz -R $REPO`.

**Fallback (operator only, skips attestation):** if the deployer can't run yet (bot not installed, roots not
pinned), deploy from your checkout by hand:

```sh
scripts/site/deploy-manual.sh --bucket "$(cd infra/envs/prod && tofu output -raw site_bucket)" \
  --distribution "$(cd infra/envs/prod && tofu output -raw distribution_id)" \
  --origin https://staging.shrincs.review
```

Record in the infra PR that this happened. The next attested `site-current` replaces it.

## 7. Verify (phase 1 and phase 2 exit criteria)

```sh
bun run smoke -- --base https://staging.shrincs.review --artifacts https://artifacts.shrincs.review
bun run smoke -- phase-exit --phase 1 --base https://staging.shrincs.review
bun run smoke -- phase-exit --phase 2 --base https://staging.shrincs.review --device-flow
```

Each command exits non-zero on any failure and prints a checklist of manual evidence. Capture that evidence into the
infra PR (`infra/evidence/phase-1/`, `phase-2/`). It includes:
- `dig +short staging.shrincs.review @1.1.1.1` (CloudFront) and the TLS certificate issuer (Amazon).
- `aws ssm start-session` works on the API host and the proxy. There is no port 22.
- The API host role is denied `ec2:*`, `sqs:*` and `kms:*`:
  `aws iam simulate-principal-policy --policy-source-arn <api host role> --action-names ec2:RunInstances sqs:SendMessage kms:Sign`.
- Proxy, from the API host (`HTTPS_PROXY` from `/etc/shrincs/api.env`): `curl -x $HTTPS_PROXY -sI https://api.github.com`
  is allowed, and `curl -x $HTTPS_PROXY -sI https://example.com` is denied (403).
- Backups: objects appear under `backups/web-wal/` within a minute and under `backups/web-snapshots/` within 15
  minutes. Restore test: `infra/docs/runbooks/restore.md`.
- The data export appears at `https://staging.shrincs.review/data/api-manifest.json` within 15 minutes.
- The apex is unchanged: `dig +short shrincs.review` still returns the four Squarespace addresses, and
  `dig +short www.shrincs.review` returns `ext-sq.squarespace.com.`.
- Sign-in: the device flow works with a test account (`--device-flow` prints the steps).
- A test PR from a T0 account gets `shrincs-gate` failed with `no-lease`, and no intake page appears.

## 8. Rollback and stop switches

- **Site:** re-run the `site` workflow on an older commit. The deployer refuses non-ancestor SHAs, so the fallback
  script is the rollback path.
- **API host:** `aws ssm send-command` with `sudo /usr/local/sbin/shrincs-install-release <old version> <old sha256>`.
- **Webhooks:** deactivate the bot App webhook. GitHub keeps the failed deliveries, and the reconciler redelivers them.
- **Everything:** `infra/docs/runbooks/kill-switches.md`. The apex and `www` were never touched, so DNS needs no rollback.

## 9. What this deploy deliberately leaves out

| Not deployed | Turn on when | How |
|---|---|---|
| Runner fleet (dispatcher, collector, reaper, job VMs) | A baked runner AMI passes `infra/tests/isolation` (phase 4) | `enable_runner_fleet = true`, `runner_ami_id` |
| Orchestrator | Bedrock model access is enabled, the orchestrator App exists, and a week of dry runs is clean (phase 5) | `enable_orchestrator = true`, `orchestrator_app_id`, `orchestrator_installation_id`; `ORCHESTRATOR_DRY_RUN` stays `true` at first |
| Apex and `www` | The launch checklist | `docs/runbooks/launch.md` |
| GitHub rulesets as code | Optional | `enable_github = true` with the offline admin App, or the manual checklist in `infra/modules/github/README.md` |
