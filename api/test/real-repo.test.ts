// Integration smoke against the REAL repository content (seed pack, protocol, governance).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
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
    expect(status.protocol.version).toBe("0.2.0");
    // Released older versions stay reachable byte-for-byte (REQ-504).
    const old = (await (await env.req("GET", "/api/v1/protocol/0.1.0")).json()) as { version: string; sha256: string };
    expect(old.version).toBe("0.1.0");
    expect(old.sha256).toBe(createHash("sha256").update(readFileSync(join(REAL_ROOT, "protocol", "versions", "protocol-v0.1.0.txt"))).digest("hex"));
  });

  it("a T1 newcomer gets a general-track seed task with an enveloped work packet", async () => {
    const env = makeEnv({ root: REAL_ROOT });
    const tok = await env.signIn(5001, "newcomer");
    setControl(env.ctx, "tier:5001", { tier: "T1" }, "test", "u1");
    refreshTier(env.ctx, 5001);
    await env.req("PUT", "/api/v1/me/profile", { token: tok, body: { employers: [], funders: [], capability: { tracks: ["general"], tools: [] } } });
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
