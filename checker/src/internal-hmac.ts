// The one implementation of the `/internal/*` HMAC (ADR 0007, owner decision 2026-12-10; 01 §6.1, 03 §2.3 A).
// Used by the Task API middleware and by every internal caller (webhook-ingest, hygiene, dispatcher, ...).
// Signed string: `<timestamp>.<delivery>.<body>`; HMAC-SHA256, lowercase hex, header value `sha256=<hex>`.
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const HEADER_TIMESTAMP = "x-shrincs-timestamp";
export const HEADER_DELIVERY = "x-shrincs-delivery";
export const HEADER_SIGNATURE = "x-shrincs-signature-256";

/** Delivery IDs: letters, digits and `-` only, 1–100 characters. No dots, so the signed string is unambiguous. */
export const DELIVERY_ID_RE = /^[A-Za-z0-9-]{1,100}$/;
/** Unix seconds, decimal. */
export const TIMESTAMP_RE = /^\d{9,12}$/;
/** Replay window in seconds. */
export const REPLAY_WINDOW_S = 300;

export interface InternalHeaders {
  [HEADER_TIMESTAMP]: string;
  [HEADER_DELIVERY]: string;
  [HEADER_SIGNATURE]: string;
}

export function internalSignature(secret: string | Buffer, timestamp: string, delivery: string, body: string): string {
  return `sha256=${createHmac("sha256", secret).update(`${timestamp}.${delivery}.${body}`, "utf8").digest("hex")}`;
}

/** Headers for a signed internal request. Throws on a malformed timestamp or delivery ID (caller bug). */
export function signInternal(secret: string | Buffer, timestamp: string, delivery: string, body: string): InternalHeaders {
  if (!TIMESTAMP_RE.test(timestamp)) throw new Error(`internal-hmac: bad timestamp ${JSON.stringify(timestamp)}`);
  if (!DELIVERY_ID_RE.test(delivery)) throw new Error(`internal-hmac: bad delivery id ${JSON.stringify(delivery)}`);
  return {
    [HEADER_TIMESTAMP]: timestamp,
    [HEADER_DELIVERY]: delivery,
    [HEADER_SIGNATURE]: internalSignature(secret, timestamp, delivery, body),
  };
}

/** Convenience for callers: current time and a fresh UUID delivery ID unless given. */
export function signInternalNow(secret: string | Buffer, body: string, opts: { now?: Date; delivery?: string } = {}): InternalHeaders {
  const ts = String(Math.floor((opts.now ?? new Date()).getTime() / 1000));
  return signInternal(secret, ts, opts.delivery ?? randomUUID(), body);
}

export type InternalVerifyResult =
  | { ok: true; delivery: string; timestamp: number }
  | { ok: false; reason: "missing-signature-headers" | "malformed-signature-headers" | "bad-signature" | "outside-replay-window" };

/** Verify headers + body. Constant-time compare; the replay window is checked after the signature. */
export function verifyInternal(
  secret: string | Buffer,
  h: { timestamp: string | undefined | null; delivery: string | undefined | null; signature: string | undefined | null },
  body: string,
  now: Date,
): InternalVerifyResult {
  if (!h.timestamp || !h.delivery || !h.signature) return { ok: false, reason: "missing-signature-headers" };
  if (!TIMESTAMP_RE.test(h.timestamp) || !DELIVERY_ID_RE.test(h.delivery)) return { ok: false, reason: "malformed-signature-headers" };
  const expected = Buffer.from(internalSignature(secret, h.timestamp, h.delivery, body), "utf8");
  const given = Buffer.from(h.signature, "utf8");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: "bad-signature" };
  const ts = Number(h.timestamp);
  if (Math.abs(now.getTime() / 1000 - ts) > REPLAY_WINDOW_S) return { ok: false, reason: "outside-replay-window" };
  return { ok: true, delivery: h.delivery, timestamp: ts };
}
