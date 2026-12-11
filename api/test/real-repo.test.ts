// Integration smoke against the REAL repository content (seed pack, protocol, governance).
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { minisignVerifyKeyring, parseKeyring, protocolDate } from "@shrincs/checker";
import { setControl } from "../src/controls.ts";
import { refreshTier } from "../src/people.ts";
import { AGENT, REAL_ROOT, makeEnv } from "./helpers.ts";

describe("task API on the real repo", () => {
  it("imports the Day-1 seed pack with ≥200 slots and publishes the protocol hash", async () => {
    const env = makeEnv({ root: REAL_ROOT });
    const t = (await (await env.req("GET", "/api/v1/tasks")).json()) as { tasks: { id: string; slots: number; kind: string }[] };
    const seed = t.tasks.filter((x) => /^TASK-\d{6}$/.test(x.id));
    expect(seed.length).toBeGreaterThanOrEqual(100);
    expect(seed.reduce((a, x) => a + x.slots, 0)).toBeGreaterThanOrEqual(200);
    const status = (await (await env.req("GET", "/api/v1/status")).json()) as { protocol: { version: string; sha256: string } };
    const sha = createHash("sha256").update(readFileSync(join(REAL_ROOT, "protocol", "protocol.txt"))).digest("hex");
    expect(status.protocol.sha256).toBe(sha);
    expect(status.protocol.version).toBe("0.3.0");
    // Released older versions stay reachable byte-for-byte (REQ-504).
    const old = (await (await env.req("GET", "/api/v1/protocol/0.1.0")).json()) as { version: string; sha256: string };
    expect(old.version).toBe("0.1.0");
    expect(old.sha256).toBe(createHash("sha256").update(readFileSync(join(REAL_ROOT, "protocol", "versions", "protocol-v0.1.0.txt"))).digest("hex"));
  });

  it("serves a minisign signature only when it verifies against the served bytes", async () => {
    const minisignPubkey = (JSON.parse(readFileSync(join(REAL_ROOT, "config", "project.json"), "utf8")) as { minisignPubkey: string }).minisignPubkey;
    const minisignKeys = parseKeyring(readFileSync(join(REAL_ROOT, "protocol", "signing-keys.json"), "utf8"));
    // The current key alone does not verify 0.2.0 (ADR 0028: it was signed by the retired key).
    const curOnly = makeEnv({ root: REAL_ROOT, config: { minisignPubkey } });
    expect(((await (await curOnly.req("GET", "/api/v1/protocol/0.2.0")).json()) as { minisign_signature: string | null }).minisign_signature).toBeNull();
    const env = makeEnv({ root: REAL_ROOT, config: { minisignPubkey, minisignKeys } });
    const v2 = (await (await env.req("GET", "/api/v1/protocol/0.2.0")).json()) as { minisign_signature: string | null; minisign_key_id: string | null };
    expect(v2.minisign_signature).toBe(readFileSync(join(REAL_ROOT, "protocol", "versions", "protocol-v0.2.0.txt.minisig"), "utf8"));
    expect(v2.minisign_key_id).toBe("C1DA24EE77117EA2");
    const cur = (await (await env.req("GET", "/api/v1/protocol/latest")).json()) as { version: string; minisign_signature: string | null };
    const status = (await (await env.req("GET", "/api/v1/status")).json()) as { protocol: { minisign_signed: boolean; last_signed_version: string | null } };
    const curSig = join(REAL_ROOT, "protocol", "versions", `protocol-v${cur.version}.txt.minisig`);
    const curBytes = readFileSync(join(REAL_ROOT, "protocol", "protocol.txt"));
    const signed = existsSync(curSig) && minisignVerifyKeyring(curBytes, readFileSync(curSig, "utf8"), minisignKeys, protocolDate(curBytes.toString("utf8"))).ok;
    expect(cur.minisign_signature !== null).toBe(signed);
    expect(status.protocol.minisign_signed).toBe(signed);
    expect(status.protocol.last_signed_version).toBe(signed ? cur.version : "0.2.0");
    // Without a key nothing can be verified, so nothing is claimed.
    const nokey = makeEnv({ root: REAL_ROOT });
    expect(((await (await nokey.req("GET", "/api/v1/protocol/0.2.0")).json()) as { minisign_signature: string | null }).minisign_signature).toBeNull();
    expect(((await (await nokey.req("GET", "/api/v1/status")).json()) as { protocol: { last_signed_version: string | null } }).protocol.last_signed_version).toBeNull();
  });

  it("a T1 newcomer gets a general-track seed task with an enveloped work packet", async () => {
    const env = makeEnv({ root: REAL_ROOT });
    const tok = await env.signIn(5001, "newcomer");
    setControl(env.ctx, "tier:5001", { tier: "T1" }, "test", "u1");
    refreshTier(env.ctx, 5001);
    await env.req("PUT", "/api/v1/me/profile", { token: tok, body: { capability: { tracks: ["general"], tools: [] } } });
    const r = await env.req("POST", "/api/v1/leases/next", { token: tok, body: { agent: AGENT } });
    expect(r.status).toBe(200);
    const j = (await r.json()) as { lease: { id: string; task: string }; packet: Record<string, unknown> };
    expect(j.lease.task).toMatch(/^TASK-\d{6}$/);
    const hasEnvelope = JSON.stringify(j).includes("UNTRUSTED_");
    expect(hasEnvelope).toBe(true);
  });
});

describe("work packet templates", () => {
  it("every task kind's template file exists (REQ-574)", async () => {
    const { existsSync } = await import("node:fs");
    const { TASK_KINDS } = await import("@shrincs/checker");
    for (const k of TASK_KINDS) expect(existsSync(join(REAL_ROOT, "protocol", "templates", `${k}.md`)), k).toBe(true);
  });
});
