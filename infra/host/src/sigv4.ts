// AWS Signature Version 4 (header form) for the two calls the API host makes: S3 PutObject and Secrets Manager
// GetSecretValue. Hand-written so the host release needs no AWS SDK (ADR 5012). Tested against AWS's published vectors.
import { createHash, createHmac } from "node:crypto";

export interface Credentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export interface SignInput {
  method: string;
  url: string;
  headers: Record<string, string>;
  /** Hex sha256 of the payload, or "UNSIGNED-PAYLOAD". Computed from `body` when omitted. */
  payloadHash?: string;
  body?: Uint8Array | string;
  region: string;
  service: string;
  credentials: Credentials;
  date: Date;
  /** S3 signs the path as-is (single encoding); other services double-encode. */
  doubleEncodePath?: boolean;
}

const sha256Hex = (d: Uint8Array | string): string => createHash("sha256").update(d).digest("hex");
const hmac = (key: Uint8Array | string, d: string): Buffer => createHmac("sha256", key).update(d, "utf8").digest();

/** RFC 3986 encoding as SigV4 requires (unreserved: A-Z a-z 0-9 - _ . ~). */
export function uriEncode(s: string, encodeSlash = true): string {
  let out = "";
  for (const b of Buffer.from(s, "utf8")) {
    const c = String.fromCharCode(b);
    if (/[A-Za-z0-9\-_.~]/.test(c) || (c === "/" && !encodeSlash)) out += c;
    else out += `%${b.toString(16).toUpperCase().padStart(2, "0")}`;
  }
  return out;
}

export function amzDate(d: Date): { amzDate: string; dateStamp: string } {
  const s = d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return { amzDate: s, dateStamp: s.slice(0, 8) };
}

export function signingKey(secret: string, dateStamp: string, region: string, service: string): Buffer {
  return hmac(hmac(hmac(hmac(`AWS4${secret}`, dateStamp), region), service), "aws4_request");
}

export function canonicalRequest(i: SignInput, signedHeaders: string[], headers: Record<string, string>, payloadHash: string): string {
  const u = new URL(i.url);
  // URL already percent-encodes the path; decode per segment and re-encode the SigV4 way.
  const segments = u.pathname.split("/").map((p) => uriEncode(decodeURIComponent(p)));
  let path = segments.join("/") || "/";
  if (i.doubleEncodePath) path = path.split("/").map((p) => uriEncode(p)).join("/");
  const query = [...u.searchParams.entries()]
    .map(([k, v]) => [uriEncode(k), uriEncode(v)] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const canonHeaders = signedHeaders.map((h) => `${h}:${(headers[h] as string).trim().replace(/\s+/g, " ")}\n`).join("");
  return [i.method.toUpperCase(), path, query, canonHeaders, signedHeaders.join(";"), payloadHash].join("\n");
}

/** Returns the headers to send (input headers + host, x-amz-date, x-amz-content-sha256 for s3, token, authorization). */
export function sign(i: SignInput): Record<string, string> {
  const { amzDate: ad, dateStamp } = amzDate(i.date);
  const payloadHash = i.payloadHash ?? sha256Hex(i.body ?? "");
  const lower: Record<string, string> = {};
  for (const [k, v] of Object.entries(i.headers)) lower[k.toLowerCase()] = v;
  if (!lower.host) lower.host = new URL(i.url).host;
  lower["x-amz-date"] = ad;
  if (i.service === "s3") lower["x-amz-content-sha256"] = payloadHash;
  if (i.credentials.sessionToken) lower["x-amz-security-token"] = i.credentials.sessionToken;
  const signed = Object.keys(lower).sort();
  const creq = canonicalRequest(i, signed, lower, payloadHash);
  const scope = `${dateStamp}/${i.region}/${i.service}/aws4_request`;
  const sts = ["AWS4-HMAC-SHA256", ad, scope, sha256Hex(creq)].join("\n");
  const sig = createHmac("sha256", signingKey(i.credentials.secretAccessKey, dateStamp, i.region, i.service)).update(sts, "utf8").digest("hex");
  lower.authorization = `AWS4-HMAC-SHA256 Credential=${i.credentials.accessKeyId}/${scope}, SignedHeaders=${signed.join(";")}, Signature=${sig}`;
  return lower;
}
