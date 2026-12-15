// ADR 0028: protocol signatures verify against the key valid for each version, and report which key signed.
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { effectiveKeyring, minisignKeyId, minisignVerifyKeyring, parseKeyring, protocolDate, type MinisignKey } from "../src/minisign.ts";

const root = join(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p));

/** A throwaway minisign key pair (test only): public key line and a signer producing .minisig text. */
function testKey(keyIdHex: string) {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const raw = Buffer.from(publicKey.export({ format: "jwk" }).x!, "base64url");
  const id = Buffer.from(keyIdHex, "hex").reverse();
  const pubkey = Buffer.concat([Buffer.from("Ed"), id, raw]).toString("base64");
  const signFile = (msg: Buffer, trusted = "timestamp:1797000000\tfile:protocol.txt") => {
    const s = sign(null, createHash("blake2b512").update(msg).digest(), privateKey);
    const g = sign(null, Buffer.concat([s, Buffer.from(trusted)]), privateKey);
    return ["untrusted comment: test", Buffer.concat([Buffer.from("ED"), id, s]).toString("base64"), `trusted comment: ${trusted}`, g.toString("base64"), ""].join("\n");
  };
  return { pubkey, signFile };
}

const ring = parseKeyring(read("protocol/signing-keys.json").toString("utf8"));

describe("protocol keyring (ADR 0028)", () => {
  it("has exactly one current key, the committed one, and the retired 0.2.0 key with its window ending 2026-12-11", () => {
    const cur = ring.filter((k) => k.status === "current");
    expect(cur.map((k) => k.keyId)).toEqual(["EB9481D5488883E6"]);
    expect(read("protocol/shrincs-protocol.pub").toString().trim().split("\n")[1]).toBe(cur[0]!.pubkey);
    const old = ring.find((k) => k.keyId === "C1DA24EE77117EA2")!;
    expect(old).toMatchObject({ status: "retired", validUntil: "2026-12-11" });
    expect(read(old.file!).toString().trim().split("\n")[1]).toBe(old.pubkey);
    for (const k of ring) expect(minisignKeyId(k.pubkey)).toBe(k.keyId);
  });
  it("0.2.0 still verifies under the retired key, and reports it", () => {
    const msg = read("protocol/versions/protocol-v0.2.0.txt");
    const r = minisignVerifyKeyring(msg, read("protocol/versions/protocol-v0.2.0.txt.minisig").toString(), ring, protocolDate(msg.toString()));
    expect(r).toMatchObject({ ok: true, signedBy: "C1DA24EE77117EA2", keyStatus: "retired" });
  });
  it("a key outside its window does not verify (retired key on a later version)", () => {
    const msg = read("protocol/versions/protocol-v0.2.0.txt");
    const r = minisignVerifyKeyring(msg, read("protocol/versions/protocol-v0.2.0.txt.minisig").toString(), ring, "2026-12-12");
    expect(r).toMatchObject({ ok: false, reason: "key-not-valid-for-version", signedBy: "C1DA24EE77117EA2" });
    expect(minisignVerifyKeyring(msg, read("protocol/versions/protocol-v0.2.0.txt.minisig").toString(), ring, null).ok).toBe(false);
  });
  it("a new current key verifies new signatures and reports itself (same shape as the custodial key, test key pair)", () => {
    const k = testKey("EB9481D5488883E6".replace(/./g, (c, i) => (i < 2 ? "A" : c)));
    const keys: MinisignKey[] = [{ keyId: minisignKeyId(k.pubkey)!, pubkey: k.pubkey, status: "current", validFrom: "2026-12-11", validUntil: null }, ...ring.filter((x) => x.status === "retired")];
    const msg = Buffer.from("SHRINCS PROTOCOL\nVersion: 0.3.1\nDate: 2026-12-12\n\nbody\n");
    const r = minisignVerifyKeyring(msg, k.signFile(msg), keys, protocolDate(msg.toString()));
    expect(r).toMatchObject({ ok: true, signedBy: minisignKeyId(k.pubkey), keyStatus: "current" });
    expect(minisignVerifyKeyring(Buffer.concat([msg, Buffer.from("x")]), k.signFile(msg), keys, "2026-12-12")).toMatchObject({ ok: false, reason: "signature-mismatch" });
    expect(minisignVerifyKeyring(msg, k.signFile(msg), keys, "2026-12-10")).toMatchObject({ ok: false, reason: "key-not-valid-for-version" });
  });
  it("an unknown key is rejected, even with a valid signature", () => {
    const k = testKey("0123456789ABCDEF");
    const msg = Buffer.from("Version: 0.3.0\nDate: 2026-12-11\n");
    expect(minisignVerifyKeyring(msg, k.signFile(msg), ring, "2026-12-11")).toMatchObject({ ok: false, reason: "unknown-key", signedBy: "0123456789ABCDEF" });
    expect(minisignVerifyKeyring(msg, "garbage", ring, "2026-12-11")).toMatchObject({ ok: false, reason: "bad-signature-file" });
  });
  it("a configured key not in the repo (MINISIGN_PUBKEY) is added as current with an open window", () => {
    const k = testKey("1111111111111111");
    const keys = effectiveKeyring(ring, k.pubkey);
    expect(keys[0]).toMatchObject({ keyId: "1111111111111111", status: "current", validFrom: null });
    expect(effectiveKeyring(ring, ring[0]!.pubkey)).toHaveLength(ring.length);
  });
  it("drops malformed entries", () => {
    expect(parseKeyring("nope")).toEqual([]);
    expect(parseKeyring(JSON.stringify({ keys: [{ key_id: "C1DA24EE77117EA2", pubkey: "RWTmg4hI1YGU61INNVeTddrJw4xkY7NXezQqohluZhCKppkdgSXlOmbX", status: "current" }] }))).toEqual([]);
  });
});
