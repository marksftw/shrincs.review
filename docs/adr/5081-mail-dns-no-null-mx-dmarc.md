# 5081 — Mail DNS: no null MX, mail records never in HCL, DMARC with rua

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §1.5 (apex TXT `v=spf1 -all`), §2.3 F step 3 (null MX, DMARC); ADR 5003; owner decision (session 3)

## Context
The spec assumed the domain neither sends nor receives mail, so `launch = true` created a null MX `0 .` with
`allow_overwrite = true`. The owner has since set up inbound mail through Amazon SES, outside OpenTofu:
- the apex `MX 10 inbound-smtp.us-east-1.amazonaws.com`;
- the Easy DKIM CNAMEs `<token>._domainkey.shrincs.review`;
- receipt rule set `shrincs-review-inbound`, bucket `shrincs-review-mail-097610387654` and SNS topic
  `shrincs-review-mail-inbound`.

Applying the launch would have replaced the SES MX with the null MX, and every inbound message would have been
refused from then on. The new forwarder (ADR 5082) also sends mail as `forwarder@shrincs.review`.

## Options considered
1. Manage the SES MX and DKIM CNAMEs in `modules/dns`. Rejected: they already exist, so importing them adds risk and
   no value. A typo would break mail, and the operator owns them.
2. Never manage any mail record in HCL (chosen).
3. DMARC: keep `p=reject;` alone, or add `rua` reporting.

## Decision
- **The `aws_route53_record.null_mx` resource is removed.** No HCL resource has `type = "MX"`, a `_domainkey` name,
  or an apex TXT. The only records with `allow_overwrite` are the apex alias, `www`, the apex CAA and the ACM
  validation records. A policy test enforces this.
- **SPF.** The apex `v=spf1 -all` TXT predates OpenTofu and stays unmanaged and unchanged. SES sends with its default
  MAIL FROM domain (a subdomain of `amazonses.com`). SPF is checked against that domain, which passes, and `-all` on
  the apex never applies. No custom MAIL FROM is configured. If one is ever added (for example
  `bounce.shrincs.review`), that subdomain needs its own `MX 10 feedback-smtp.us-east-1.amazonses.com` and
  `v=spf1 include:amazonses.com -all`. The apex record stays as it is.
- **DKIM.** Easy DKIM on the `shrincs.review` identity signs with `d=shrincs.review`, which aligns with
  `From: forwarder@shrincs.review`. DMARC passes on DKIM alone.
- **DMARC** (still created only with `launch = true`; `_dmarc` is new and created without `allow_overwrite`, so an
  existing record fails the apply instead of being silently replaced):
  `v=DMARC1; p=reject; adkim=s; rua=mailto:ops+dmarc@shrincs.review;`.
  - `adkim=s` is safe because the only legitimate sender is SES with Easy DKIM on the exact domain.
  - The `rua` address is in the same domain, so no external-destination authorization record is needed.
  - The reports arrive through SES inbound and the forwarder. Volume is low because the domain sends almost nothing.
  - Root variable `dmarc_rua_email`; `""` drops the tag.
- **Inbound mail is not affected by DMARC on our domain.** DMARC applies only to mail that claims
  `From: *@shrincs.review`.
- CAA `iodef` defaults to `ops+caa@shrincs.review`. Alerts go to `ops+alerts@shrincs.review`.

## Consequences
- The launch plan no longer touches any MX, and inbound mail keeps working through the cutover. The launch runbook
  must drop the "null MX" item (lead).
- With `launch = false` nothing changes: the null MX had `count = 0`, so it was never in state, and removing it is
  invisible in the plan.
- Anyone who copied the null MX into the zone by hand must restore `10 inbound-smtp.us-east-1.amazonaws.com`.
- Whether the receipt rule's recipient list covers `ops+dmarc@`, `ops+alerts@` and `ops+caa@` is an operator check
  (runbook `infra/docs/runbooks/mail.md`).
