# 5020 — Lambda ports, AWS adapters and fakes

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B, D, §3.2; 01 §7.7

## Context
Eleven Lambdas share the same outside systems (S3, SQS, Secrets Manager, KMS, Lambda, EC2, DynamoDB, CloudFront,
GitHub, the Task API). Their pure logic must stay testable without network or AWS credentials.

## Options considered
1. Each Lambda calls the AWS SDK directly.
2. One shared package `@shrincs/lambdas` with narrow port interfaces (`lib/ports.ts`), one adapter file per AWS
   service (`lib/aws/*.ts`, so a bundle only pulls the clients it imports), and in-memory fakes (`lib/fakes.ts`).

## Decision
Option 2. AWS SDK for JavaScript v3 clients pinned to 3.1188.0. DynamoDB conditions are structured
(`notExists` / `exists` / `equals`) instead of raw expressions so the fake evaluates them exactly. Adapters take any
`{ send(command) }` so tests inject a fake SDK client. No presigner is included (job VMs use the
`shrincs-runner-io` instance profile, so presigned URLs are not needed yet).

## Consequences
New AWS needs widen a port first. Fakes are never imported by a `main.ts`.
