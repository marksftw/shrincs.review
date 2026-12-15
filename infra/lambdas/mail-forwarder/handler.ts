// mail-forwarder core (ADR 5082). Triggered by the operator-created SNS topic that the SES receipt rule notifies
// (`shrincs-review-mail-inbound`); reads the raw message the rule's S3 action stored, and re-sends it through SES as
// a normal email from the forwarder address to one configured recipient, with Reply-To = the original sender.
import type { Logger } from "../lib/env.ts";
import type { HeadableObjectStore, MailSender } from "../lib/ports.ts";
import { firstAddress, noticeMessage, rewriteForForward } from "./mime.ts";

export interface ForwarderConfig {
  /** The mail bucket (the only bucket the handler reads). */
  bucket: string;
  /** Key prefix of the receipt rule's S3 action ("" = none). */
  prefix: string;
  forwardTo: string;
  forwardFrom: string;
  /** Largest message SES SendRawEmail accepts (10 MB); bigger ones become a notice with the S3 location. */
  maxRawBytes: number;
}

export interface ForwarderPorts {
  store: HeadableObjectStore;
  mail: MailSender;
  log: Logger;
  now: () => Date;
}

/** The parts of an SES "Received" notification the forwarder reads. */
export interface SesNotification {
  notificationType?: string;
  mail?: {
    messageId?: string;
    source?: string;
    timestamp?: string;
    destination?: string[];
    commonHeaders?: { from?: string[]; to?: string[]; subject?: string; date?: string };
  };
  receipt?: {
    recipients?: string[];
    spamVerdict?: { status?: string };
    virusVerdict?: { status?: string };
    action?: { type?: string; bucketName?: string; objectKey?: string; objectKeyPrefix?: string };
  };
}

export interface SnsEvent {
  Records?: { EventSource?: string; Sns?: { Message?: string; MessageId?: string } }[];
}

export type Outcome =
  | "forwarded"
  | "notice-too-large"
  | "notice-virus"
  | "notice-rejected"
  | "skipped-loop"
  | "skipped-not-received";

/** SES error codes that mean "this message will never be accepted", so retrying is useless. */
const PERMANENT = new Set(["MessageRejected", "InvalidParameterValue", "InvalidParameterCombination"]);

export const VIA = "via shrincs.review";

/** Where the receipt rule stored the message: the S3 action's own location, else prefix + SES message ID. */
export function locate(n: SesNotification, cfg: Pick<ForwarderConfig, "bucket" | "prefix">): { bucket: string; key: string } {
  const a = n.receipt?.action;
  if (a?.type === "S3" && a.bucketName && a.objectKey) return { bucket: a.bucketName, key: a.objectKey };
  const id = n.mail?.messageId;
  if (!id || !/^[A-Za-z0-9-]{1,128}$/.test(id)) throw new Error("mail-forwarder: notification has no usable messageId");
  return { bucket: cfg.bucket, key: `${cfg.prefix}${id}` };
}

const lower = (s: string) => s.trim().toLowerCase();

export function makeForwarder(cfg: ForwarderConfig, ports: ForwarderPorts) {
  const self = lower(cfg.forwardFrom);

  async function notice(n: SesNotification, loc: { bucket: string; key: string }, reason: string, size?: number): Promise<void> {
    const h = n.mail?.commonHeaders ?? {};
    const replyTo = firstAddress(h.from?.[0] ?? "") ?? firstAddress(n.mail?.source ?? "");
    const verdict = (v?: { status?: string }) => v?.status ?? "n/a";
    const text = [
      `A message to ${(n.receipt?.recipients ?? n.mail?.destination ?? []).join(", ") || "(unknown)"} was received but not forwarded.`,
      "",
      `Reason:   ${reason}`,
      `From:     ${(h.from ?? []).join(", ") || "(none)"}`,
      `Subject:  ${h.subject ?? "(none)"}`,
      `Date:     ${h.date ?? n.mail?.timestamp ?? "(unknown)"}`,
      `Size:     ${size === undefined ? "(unknown)" : `${size} bytes`}`,
      `Spam:     ${verdict(n.receipt?.spamVerdict)}   Virus: ${verdict(n.receipt?.virusVerdict)}`,
      "",
      "The raw message is kept in the mail bucket:",
      `  s3://${loc.bucket}/${loc.key}`,
      "Fetch it from the admin box with:",
      `  aws s3 cp s3://${loc.bucket}/${loc.key} ./message.eml`,
      "",
    ].join("\n");
    const raw = noticeMessage({
      from: cfg.forwardFrom,
      to: cfg.forwardTo,
      replyTo,
      subject: `[not forwarded: ${reason}] ${(h.subject ?? "").replace(/[\r\n]+/g, " ")}`.trim(),
      text,
      date: ports.now(),
    });
    await ports.mail.sendRaw({ source: cfg.forwardFrom, destinations: [cfg.forwardTo], raw });
  }

  async function one(n: SesNotification): Promise<Outcome> {
    if (n.notificationType !== "Received") return "skipped-not-received";
    const loc = locate(n, cfg);
    if (loc.bucket !== cfg.bucket || !loc.key.startsWith(cfg.prefix)) {
      throw new Error(`mail-forwarder: refusing s3://${loc.bucket}/${loc.key} (outside the configured mail bucket/prefix)`);
    }
    // Loops: bounces and replies to the forwarder itself, and anything that claims to come from it.
    const recipients = (n.receipt?.recipients ?? n.mail?.destination ?? []).map(lower);
    if (recipients.length > 0 && recipients.every((r) => r === self)) return "skipped-loop";
    const fromAddrs = (n.mail?.commonHeaders?.from ?? []).map((f) => lower(firstAddress(f) ?? ""));
    if (fromAddrs.includes(self) || lower(n.mail?.source ?? "") === self) return "skipped-loop";

    if (n.receipt?.virusVerdict?.status === "FAIL") {
      await notice(n, loc, "virus scan failed");
      return "notice-virus";
    }
    const head = await ports.store.head(loc.bucket, loc.key);
    if (!head) throw new Error(`mail-forwarder: s3://${loc.bucket}/${loc.key} not found`);
    // The rewrite changes the header size by well under 4 KiB; skip the download when it cannot fit anyway.
    if (head.size > cfg.maxRawBytes + 4096) {
      await notice(n, loc, "too large for SES", head.size);
      return "notice-too-large";
    }
    const raw = await ports.store.get(loc.bucket, loc.key);
    if (!raw) throw new Error(`mail-forwarder: s3://${loc.bucket}/${loc.key} vanished`);
    const spam = n.receipt?.spamVerdict?.status === "FAIL";
    const out = rewriteForForward(raw, {
      forwardFrom: cfg.forwardFrom,
      via: VIA,
      envelopeSender: n.mail?.source,
      subjectPrefix: spam ? "[SPAM] " : undefined,
      extra: { "X-Shrincs-Forwarded-From-Key": `s3://${loc.bucket}/${loc.key}` },
    });
    if (out.raw.length > cfg.maxRawBytes) {
      await notice(n, loc, "too large for SES", raw.length);
      return "notice-too-large";
    }
    try {
      await ports.mail.sendRaw({ source: cfg.forwardFrom, destinations: [cfg.forwardTo], raw: out.raw });
      return "forwarded";
    } catch (e) {
      const code = (e as Error).name;
      if (!PERMANENT.has(code)) throw e; // throttling, network: the async invoke retries
      ports.log.warn("mail-forwarder.rejected", { code, key: loc.key });
      await notice(n, loc, `rejected by SES (${code})`, raw.length);
      return "notice-rejected";
    }
  }

  return async (event: SnsEvent): Promise<{ outcomes: Outcome[] }> => {
    const outcomes: Outcome[] = [];
    for (const r of event.Records ?? []) {
      if (r.EventSource !== "aws:sns" || typeof r.Sns?.Message !== "string") throw new Error("mail-forwarder: expected an SNS record");
      let n: SesNotification;
      try {
        n = JSON.parse(r.Sns.Message) as SesNotification;
      } catch {
        throw new Error("mail-forwarder: SNS message is not JSON");
      }
      const o = await one(n);
      // No addresses in logs: the recipient is personal data, and senders are in the S3 object anyway.
      ports.log.info("mail-forwarder.done", { outcome: o, messageId: n.mail?.messageId, sns: r.Sns.MessageId });
      outcomes.push(o);
    }
    return { outcomes };
  };
}
