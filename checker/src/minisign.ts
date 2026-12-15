// minisign signature verification (03 §2.3 A, Q-I16), so the site and the Task API only report a protocol signature
// that verifies against the exact bytes they serve. Never throws: malformed keys or signatures give ok: false.
//
// Formats: public key = base64("Ed" || key_id(8, little-endian) || ed25519_pk(32)).
// .minisig = "untrusted comment: ..." / base64(alg(2) || key_id(8) || sig(64)) / "trusted comment: ..." /
// base64(global_sig(64)). alg "Ed" signs the file bytes; "ED" signs BLAKE2b-512 of them. The global signature
// covers sig(64) || trusted comment text.
import { createHash, createPublicKey, verify } from "node:crypto";

export interface MinisignResult {
  ok: boolean;
  /** Key ID of the public key, upper-case hex (as minisign prints it), when the key parses. */
  keyId: string | null;
  trustedComment: string | null;
  reason: string;
}

/** Key ID (upper-case hex) of a minisign public key line, or null when it does not parse. */
export function minisignKeyId(pubkey: string): string | null {
  const pub = Buffer.from(pubkey.trim(), "base64");
  if (pub.length !== 42 || pub.subarray(0, 2).toString("latin1") !== "Ed") return null;
  return Buffer.from(pub.subarray(2, 10)).reverse().toString("hex").toUpperCase();
}

export function minisignVerify(message: Uint8Array | string, signatureFile: string, pubkey: string | null | undefined): MinisignResult {
  const res = (ok: boolean, reason: string, keyId: string | null = null, trustedComment: string | null = null): MinisignResult => ({ ok, keyId, trustedComment, reason });
  if (!pubkey) return res(false, "no-public-key");
  const pub = Buffer.from(pubkey.trim(), "base64");
  const keyId = minisignKeyId(pubkey);
  if (!keyId) return res(false, "bad-public-key");
  const lines = signatureFile.replace(/\r\n/g, "\n").split("\n");
  const sig = Buffer.from(lines[1] ?? "", "base64");
  const trustedLine = lines[2] ?? "";
  const global = Buffer.from(lines[3] ?? "", "base64");
  if (sig.length !== 74 || !trustedLine.startsWith("trusted comment: ") || global.length !== 64) return res(false, "bad-signature-file", keyId);
  const alg = sig.subarray(0, 2).toString("latin1");
  if (alg !== "Ed" && alg !== "ED") return res(false, "bad-algorithm", keyId);
  if (!sig.subarray(2, 10).equals(pub.subarray(2, 10))) return res(false, "key-id-mismatch", keyId);
  const trusted = trustedLine.slice("trusted comment: ".length);
  try {
    const key = createPublicKey({ key: { kty: "OKP", crv: "Ed25519", x: pub.subarray(10).toString("base64url") }, format: "jwk" });
    const msg = typeof message === "string" ? Buffer.from(message, "utf8") : Buffer.from(message);
    const signed = alg === "ED" ? createHash("blake2b512").update(msg).digest() : msg;
    if (!verify(null, signed, key, sig.subarray(10))) return res(false, "signature-mismatch", keyId, trusted);
    if (!verify(null, Buffer.concat([sig.subarray(10), Buffer.from(trusted, "utf8")]), key, global)) return res(false, "trusted-comment-mismatch", keyId, trusted);
  } catch {
    return res(false, "bad-public-key", keyId);
  }
  return res(true, "verified", keyId, trusted);
}

// ---------------------------------------------------------------- keyring (ADR 0028, key rotation 2026-12-11)

/** One protocol signing key from `protocol/signing-keys.json`. Dates are UTC `YYYY-MM-DD`, inclusive. */
export interface MinisignKey {
  keyId: string;
  pubkey: string;
  status: "current" | "retired";
  validFrom: string | null;
  validUntil: string | null;
  file?: string;
}

export interface KeyringResult extends MinisignResult {
  /** Key ID the signature names (upper-case hex), when the signature file parses. */
  signedBy: string | null;
  keyStatus: "current" | "retired" | null;
}

/** Parse `protocol/signing-keys.json`. Entries whose key does not parse, or whose key_id disagrees with it, are dropped. */
export function parseKeyring(json: string): MinisignKey[] {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return [];
  }
  const keys = (raw as { keys?: unknown })?.keys;
  if (!Array.isArray(keys)) return [];
  const date = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  return keys.flatMap((k: any): MinisignKey[] => {
    const keyId = typeof k?.pubkey === "string" ? minisignKeyId(k.pubkey) : null;
    if (!keyId || keyId !== k.key_id || (k.status !== "current" && k.status !== "retired")) return [];
    return [{ keyId, pubkey: k.pubkey.trim(), status: k.status, validFrom: date(k.valid_from), validUntil: date(k.valid_until), ...(typeof k.file === "string" ? { file: k.file } : {}) }];
  });
}

/** Key ID named inside a .minisig file (upper-case hex), or null. */
export function minisignSignatureKeyId(signatureFile: string): string | null {
  const sig = Buffer.from(signatureFile.replace(/\r\n/g, "\n").split("\n")[1] ?? "", "base64");
  return sig.length === 74 ? Buffer.from(sig.subarray(2, 10)).reverse().toString("hex").toUpperCase() : null;
}

/** The `Date: YYYY-MM-DD` header of a protocol text, or null. */
export function protocolDate(text: string): string | null {
  return /^Date:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(text.split("\n").slice(0, 12).join("\n"))?.[1] ?? null;
}

/**
 * Verify a protocol version's signature against the key valid for it: the keyring key the signature names, if the
 * version's date lies inside that key's window. An unknown key, or a key outside its window, never verifies.
 */
export function minisignVerifyKeyring(message: Uint8Array | string, signatureFile: string, keys: readonly MinisignKey[], versionDate: string | null): KeyringResult {
  const signedBy = minisignSignatureKeyId(signatureFile);
  const out = (r: MinisignResult, status: KeyringResult["keyStatus"] = null): KeyringResult => ({ ...r, signedBy, keyStatus: status });
  if (!signedBy) return out({ ok: false, keyId: null, trustedComment: null, reason: "bad-signature-file" });
  const key = keys.find((k) => k.keyId === signedBy);
  if (!key) return out({ ok: false, keyId: null, trustedComment: null, reason: "unknown-key" });
  if (!versionDate || (key.validFrom && versionDate < key.validFrom) || (key.validUntil && versionDate > key.validUntil)) {
    return out({ ok: false, keyId: key.keyId, trustedComment: null, reason: "key-not-valid-for-version" }, key.status);
  }
  return out(minisignVerify(message, signatureFile, key.pubkey), key.status);
}

/**
 * The keyring in effect: the repo's keys, plus a configured current key (e.g. MINISIGN_PUBKEY) if the repo lacks it.
 * A configured key not in the repo gets an open window and status "current".
 */
export function effectiveKeyring(repoKeys: readonly MinisignKey[], configured: string | null | undefined): MinisignKey[] {
  const keys = [...repoKeys];
  const id = configured ? minisignKeyId(configured) : null;
  if (configured && id && !keys.some((k) => k.keyId === id)) keys.unshift({ keyId: id, pubkey: configured.trim(), status: "current", validFrom: null, validUntil: null });
  return keys;
}
