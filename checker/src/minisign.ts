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
