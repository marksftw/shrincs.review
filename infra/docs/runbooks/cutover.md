# Runbook: DNS cutover from Squarespace (03 §2.3 F, phase 3)

Prerequisites:
- `staging.shrincs.review` serves end to end over CloudFront with a valid ACM certificate.
- The rollback has been rehearsed on staging.

1. TTLs on the apex and `www` are already 300 s, so nothing needs lowering.
2. Confirm that the ACM certificate covers the apex, `www`, `staging` and `artifacts` and shows `ISSUED`. The `web-host` module validates it by DNS-01.
3. After the apply in step 4, confirm the CAA records and `_dmarc` (`v=DMARC1; p=reject; adkim=s; rua=mailto:ops+dmarc@shrincs.review;`) from `modules/dns`. Also confirm the unmanaged mail records are unchanged: the apex `MX 10 inbound-smtp.us-east-1.amazonaws.com`, the DKIM CNAMEs and `v=spf1 -all` (ADR 5081, `infra/docs/runbooks/mail.md` step 5). Turn on CT monitoring.
4. Cut over: apply `envs/prod` with `launch = true` and the apex + `www` in `site_hostnames` (`launch.tfvars.example`, docs/runbooks/launch.md), then plan, review and apply. This UPSERTs the apex A/AAAA alias and the `www` CNAME to the production distribution, with zero TLS gap.
5. Verify: run `dig +short shrincs.review @1.1.1.1` and repeat against `8.8.8.8`, `9.9.9.9` and `169.254.169.253`. Then `curl -sI https://shrincs.review/healthz` and `curl -sI https://www.shrincs.review/` (expect a 301 to the apex).
6. **Rollback.** Re-apply with `launch = false` (staging-only hostnames), then UPSERT these three records by hand (`aws route53 change-resource-record-sets`, zone `Z05318173R0IA1CU2LA1P`), all with TTL 300:
   - `shrincs.review.` A: `198.185.159.144`, `198.185.159.145`, `198.49.23.144`, `198.49.23.145`
   - `shrincs.review.` TXT: `"v=spf1 -all"`
   - `www.shrincs.review.` CNAME: `ext-sq.squarespace.com.`
   - Any apex CAA that existed before launch (saved in the infra PR at launch.md step 11): the launch apply
     overwrote it, and `launch = false` deletes the managed one. The apex MX is not managed by OpenTofu, so neither
     the launch nor the rollback touches it.

   **Never** recreate `dev.shrincs.review.`

   Then point the API host back at the staging origin: over SSM, set `SITE_ORIGIN` and `API_BASE` in
   `/etc/shrincs/api.env` to the staging values and `systemctl restart shrincs-api`. Set the repository variable
   `SITE_ORIGIN` back and republish the site (docs/runbooks/launch.md steps 12a and 14 in reverse).
7. Once the cutover is stable, delete `dev.shrincs.review` and remove 80/443 from `launch-wizard-1`. Rule for every record: delete the DNS record **before** releasing or reassigning its IP. The weekly check compares the zone's A records with the account's EIPs.
8. Owner, at Squarespace: turn on registrar lock and hardware 2FA, keep the registration, and cancel the website plan.
9. DNSSEC (phase 6): enable Route 53 signing, wait, then add the DS at Squarespace. To remove it, take the DS out first and stop signing after.
