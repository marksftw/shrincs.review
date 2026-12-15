// Lambda entrypoint for `mail-forwarder` (Node 22, ESM). Subscribed to the SES inbound SNS topic; reads the raw
// message from the mail bucket and re-sends it with SES SendRawEmail (ADR 5082, infra/envs/mail).
import { S3ObjectStore } from "../lib/aws/s3.ts";
import { SesMailSender } from "../lib/aws/ses.ts";
import { intEnv, makeLogger, readEnv, type EnvSource, type Logger } from "../lib/env.ts";
import type { HeadableObjectStore, MailSender } from "../lib/ports.ts";
import { makeForwarder, type ForwarderConfig, type SnsEvent } from "./handler.ts";

export const REQUIRED_ENV = ["MAIL_BUCKET", "FORWARD_TO", "FORWARD_FROM", "AWS_REGION"] as const;
export const OPTIONAL_ENV = ["MAIL_PREFIX", "MAX_RAW_BYTES"] as const;

/** SES v1 SendRawEmail message limit (10 MB), with a little room. */
export const DEFAULT_MAX_RAW_BYTES = 10_000_000;

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

export function configFromEnv(env: EnvSource): ForwarderConfig {
  const e = readEnv(REQUIRED_ENV, OPTIONAL_ENV, env);
  for (const k of ["FORWARD_TO", "FORWARD_FROM"] as const) {
    if (!EMAIL.test(e[k])) throw new Error(`mail-forwarder: ${k} is not a plain email address`);
  }
  const fromDomain = (e.FORWARD_FROM.split("@")[1] ?? "").toLowerCase();
  const toDomain = (e.FORWARD_TO.split("@")[1] ?? "").toLowerCase();
  // A recipient in the receiving domain would come straight back through SES inbound: a mail loop.
  if (toDomain === fromDomain || toDomain.endsWith(`.${fromDomain}`)) throw new Error("mail-forwarder: FORWARD_TO must be outside the forwarder's domain");
  const prefix = e.MAIL_PREFIX ?? "";
  if (!/^[A-Za-z0-9!_.*'()/-]*$/.test(prefix)) throw new Error("mail-forwarder: MAIL_PREFIX has unexpected characters");
  return {
    bucket: e.MAIL_BUCKET,
    prefix,
    forwardTo: e.FORWARD_TO,
    forwardFrom: e.FORWARD_FROM,
    maxRawBytes: intEnv(e.MAX_RAW_BYTES, DEFAULT_MAX_RAW_BYTES, 1024, DEFAULT_MAX_RAW_BYTES),
  };
}

export function makeMailForwarder(env: EnvSource, ports: { store: HeadableObjectStore; mail: MailSender; log?: Logger; now?: () => Date }) {
  return makeForwarder(configFromEnv(env), { store: ports.store, mail: ports.mail, log: ports.log ?? makeLogger({ fn: "mail-forwarder" }), now: ports.now ?? (() => new Date()) });
}

let cached: ReturnType<typeof makeMailForwarder> | undefined;

export async function handler(event: SnsEvent) {
  cached ??= makeMailForwarder(process.env, { store: new S3ObjectStore(), mail: new SesMailSender() });
  return cached(event);
}
