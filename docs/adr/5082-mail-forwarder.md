# 5082 — Mail forwarder: SNS-triggered, header rewrite, SES SendRawEmail

Status: PROPOSED
Date: 2026-12-10
Spec references: owner decision (session 3, readable mail); ADR 5020 (ports and adapters), 5081

## Context
Each inbound message reaches the owner as raw SES notification JSON through an email subscription on
`shrincs-review-mail-inbound`. The owner wants normal, readable email that can be answered with Reply.

## Options considered
- **Trigger.**
  1. An S3 event on the mail bucket. This needs `aws_s3_bucket_notification`, which owns the bucket's whole
     notification configuration, so importing or creating it could silently drop anything the operator set up.
     It also carries no SES verdicts.
  2. A Lambda subscription on the existing SNS topic (chosen). It is purely additive (one subscription and one
     permission), and the topic and receipt rule stay as they are. The SES notification carries the S3 location
     (`receipt.action` when the S3 action publishes to the topic), the recipients, and the spam and virus verdicts.
  3. A Lambda action in the receipt rule. That changes the operator's rule, and the rule would have to be imported
     exactly.
- **Sending API.**
  1. SES v1 `SendRawEmail` (chosen): IAM can pin `ses:FromAddress`.
  2. SESv2 `SendEmail` with raw content. This needs `ses:SendEmail`, and it adds a second SDK client for no gain.
- **Rewrite strategy.**
  1. Wrap the original as `message/rfc822`. Clients show it as an attachment.
  2. Re-send the original with a rewritten top-level header (chosen): it reads like normal mail.

## Decision
- `infra/lambdas/mail-forwarder` follows the session-2 layout:
  - `main.ts` exports `handler`, `REQUIRED_ENV = MAIL_BUCKET FORWARD_TO FORWARD_FROM AWS_REGION`, and the optional
    `MAIL_PREFIX` and `MAX_RAW_BYTES`.
  - `handler.ts` holds the core. `mime.ts` holds the pure rewrite.
  - It uses the lib adapters `S3ObjectStore` (`head` and `get`) and the new `SesMailSender`
    (`lib/aws/ses.ts`, port `MailSender`, fake `FakeMailSender`).
  - It uses AWS SDK v3, the same convention as every other Lambda, pinned at 3.1188.0.
- **Locating the message:** `receipt.action.bucketName/objectKey` when the action type is S3. Otherwise
  `MAIL_PREFIX + mail.messageId` (an SNS action on the same rule). Any other bucket or prefix is refused.
- **Headers.** Only the top-level header block is rewritten. The body bytes, including MIME parts and attachments,
  are passed through unchanged. Headers are read as latin1, so 8-bit bytes survive.
  - `From: "<original address> via shrincs.review" <forwarder@shrincs.review>`. Only the address goes in the display
    name, as printable ASCII with no quotes, so there is no header injection.
  - `Reply-To`: the original `Reply-To` if present (where the sender asked replies to go), else the original `From`,
    else the envelope sender.
  - `X-Original-Message-ID` and `X-Shrincs-Forwarded-From-Key: s3://bucket/key` are added.
  - These are dropped:
    - `Return-Path`, `Sender`, `Message-ID` (SES assigns one), `Bcc` and `Errors-To`;
    - `DKIM-Signature`, `DomainKey-Signature`, `ARC-*` and `Authentication-Results` (they would fail or mislead
      after the rewrite);
    - every `X-SES-*` field;
    - `Disposition-Notification-To`, `Return-Receipt-To` and `X-Confirm-Reading-To` (they would send the owner's
      real address back to the sender);
    - `Content-Length`.
  - `Subject`, `Date`, `To`, `Cc` and the MIME headers are kept.
- **Spam verdict FAIL:** the subject gets the prefix `[SPAM] `. **Virus verdict FAIL:** a notice only, and the object
  is never read.
- **Size:** SES v1 accepts up to 10 MB. `MAX_RAW_BYTES` defaults to 10,000,000.
  - If `HeadObject` shows the object can't fit, the forwarder sends a notice without downloading it.
  - If the rewritten message is too large, it sends a notice.
  - SES `MessageRejected`, `InvalidParameterValue` or `InvalidParameterCombination` also produce a notice.
  - The notice is a short text/plain mail with the sender, the subject, the size, the S3 location and an
    `aws s3 cp` command.
  - Other errors, such as throttling or network failures, fail the invocation. The asynchronous SNS→Lambda invoke
    then retries twice.
- **Loops:**
  - Mail addressed only to `forwarder@` (bounces and replies) is dropped.
  - Mail with `From` or envelope sender `forwarder@` is dropped.
  - `FORWARD_TO` inside the receiving domain is refused, both in code and in the HCL validation.
- **Logs:** no addresses, only the outcome, the SES message ID and the SNS message ID. The recipient is personal
  data, and it lives only in the gitignored `mail.tfvars` and the function's environment.

## Consequences
- If the Lambda fails after SES has accepted the message, the retry can deliver a duplicate. This is rare and
  harmless.
- The owner's replies come from the owner's own mailbox, so the sender learns that address. This is inherent to
  forwarding.
- SES sandbox: until production access is granted, `FORWARD_TO` must be a verified identity. The IAM policy also
  names that identity, because the sandbox authorizes against the recipient identity too (runbook).
- The owner's raw-JSON subscription keeps working next to the forwarder until it is retired by hand.
- After it is retired, forwarder failures show up only through the optional Errors alarm (`alarm_topic_arn`). That
  alarm goes to `ops+alerts@`, which itself depends on the forwarder. Keep the raw subscription until the alarm has
  been seen to work, or point the alerts topic at a second address.
