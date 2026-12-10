// /api/v1/queue, /internal/approvals/involvement, /internal/leases/reassignable, and pr.closed lease_release.
import { describe, expect, it } from "vitest";
import { allAudit } from "../src/audit.ts";
import { AGENT, makeEnv, type TestEnv } from "./helpers.ts";

async function contributor(env: TestEnv, id: number, login: string, employers: string[] = []): Promise<string> {
  const t = await env.signIn(id, login);
  await env.req("PUT", "/api/v1/me/profile", { token: t, body: { employers, funders: [], capability: { tracks: ["cryptography"], tools: [] } } });
  return t;
}

async function claimUnsolicited(env: TestEnv, token: string): Promise<string> {
  const r = (await (await env.req("POST", "/api/v1/leases/claim", { token, body: { agent: AGENT, task: "unsolicited-finding" } })).json()) as { lease: { id: string } };
  return r.lease.id;
}

describe("GET /api/v1/queue", () => {
  it("is public, cached JSON with open slots per kind and active leases", async () => {
    const env = makeEnv();
    const r = await env.req("GET", "/api/v1/queue");
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("public, max-age=15");
    const q = (await r.json()) as { generated_at: string; mode: string; open_tasks: number; open_slots: number; active_leases: number; kinds: { kind: string; open_slots: number; open_tasks: number; unbounded_tasks: number }[] };
    expect(q.mode).toBe("normal");
    expect(q.open_tasks).toBeGreaterThan(0);
    expect(q.open_tasks).toBe(q.kinds.reduce((s, k) => s + k.open_tasks, 0));
    expect(q.kinds.map((k) => k.kind)).toEqual([...q.kinds.map((k) => k.kind)].sort());
    expect(q.active_leases).toBe(0);
    const t = await contributor(env, 501, "q1");
    await claimUnsolicited(env, t);
    // Cached for 15 s, then fresh.
    expect(((await (await env.req("GET", "/api/v1/queue")).json()) as { active_leases: number }).active_leases).toBe(0);
    env.clock.advance(16_000);
    expect(((await (await env.req("GET", "/api/v1/queue")).json()) as { active_leases: number }).active_leases).toBe(1);
  });
});

describe("POST /internal/approvals/involvement", () => {
  it("requires HMAC and validates input", async () => {
    const env = makeEnv();
    expect((await env.app.request("/internal/approvals/involvement", { method: "POST", body: "{}" })).status).toBe(401);
    expect((await env.internal("/internal/approvals/involvement", { pr: 1, author: 2 })).status).toBe(400);
    expect((await env.internal("/internal/approvals/involvement", { pr: 1, author: 2, approvers: Array.from({ length: 51 }, (_, i) => i + 1) })).status).toBe(400);
  });

  it("reports tier and involvement (author, co-author, lease holder, shared employer, review ring, cluster)", async () => {
    const env = makeEnv();
    const author = await contributor(env, 601, "author", ["acme"]);
    await contributor(env, 602, "colleague", ["acme"]);
    await contributor(env, 603, "independent", ["other"]);
    await contributor(env, 604, "coauthor");
    await contributor(env, 605, "ringer");
    await contributor(env, 606, "clustered");
    const lease = await claimUnsolicited(env, author);
    await env.internal("/internal/events", { type: "pr.opened", pr: 77, author: 601, lease });
    env.ctx.db.prepare("UPDATE people SET tier = 'T3' WHERE id IN (602, 603, 605)").run();
    const at = env.clock.now().toISOString();
    for (const s of ["FND-000101", "FND-000102"]) env.ctx.db.prepare("INSERT INTO review_history (reviewer, author, subject, at, source) VALUES (605, 601, ?, ?, 'test')").run(s, at);
    env.ctx.db.prepare("INSERT INTO controls (scope, value, reason, by, at) VALUES ('cluster:c1', ?, 'test', 'u1', ?)").run(JSON.stringify({ members: [601, 606] }), at);

    const r = await env.internal("/internal/approvals/involvement", { pr: 77, author: 601, co_authors: [604], approvers: [601, 602, 603, 604, 605, 606, 999] });
    expect(r.status).toBe(200);
    const body = (await r.json()) as { authors: number[]; approvers: { user_id: number; tier: string; known: boolean; involved: boolean; reasons: string[] }[] };
    expect(body.authors).toEqual([601, 604]);
    const by = new Map(body.approvers.map((a) => [a.user_id, a]));
    expect(by.get(601)?.reasons).toEqual(expect.arrayContaining(["author", "lease-holder"]));
    expect(by.get(602)).toMatchObject({ tier: "T3", involved: true, reasons: ["shared-employer-or-funder"] });
    expect(by.get(603)).toMatchObject({ tier: "T3", involved: false, reasons: [] });
    expect(by.get(604)).toMatchObject({ involved: true, reasons: ["author"] });
    expect(by.get(605)).toMatchObject({ tier: "T3", involved: true, reasons: ["reviewed-author-twice-in-30d"] });
    expect(by.get(606)).toMatchObject({ involved: true, reasons: ["flagged-cluster"] });
    expect(by.get(999)).toMatchObject({ known: false, tier: "T0", involved: false });
    // Read-only: the same delivery may be retried.
    const again = await env.internal("/internal/approvals/involvement", { pr: 77, author: 601, approvers: [603] }, { delivery: "fixed-1" });
    const again2 = await env.internal("/internal/approvals/involvement", { pr: 77, author: 601, approvers: [603] }, { delivery: "fixed-1" });
    expect([again.status, again2.status]).toEqual([200, 200]);
  });
});

describe("pr.closed with lease_release", () => {
  it("releases the linked lease with the sweeper's reason code, idempotently", async () => {
    const env = makeEnv();
    const t = await contributor(env, 701, "stale1");
    const lease = await claimUnsolicited(env, t);
    await env.internal("/internal/events", { type: "pr.opened", pr: 88, author: 701, lease });
    const bad = await env.internal("/internal/events", { type: "pr.closed", pr: 88, reason: "stale", lease_release: "bogus" });
    expect(bad.status).toBe(400);
    const r = (await (await env.internal("/internal/events", { type: "pr.closed", pr: 88, reason: "stale", lease, lease_release: "time-exhausted" })).json()) as { result: { lease_release: { released: boolean; release_reason: string } } };
    expect(r.result.lease_release).toMatchObject({ released: true, release_reason: "time-exhausted", close_reason: "stale" });
    const l = (await (await env.req("GET", `/api/v1/leases/${lease}`)).json()) as { state: string; release_reason: string };
    expect(l).toMatchObject({ state: "released", release_reason: "time-exhausted" });
    const audit = allAudit(env.ctx.db).filter((e) => e.op === "lease.release" && e.object === lease);
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ actor: "internal:webhook", reason: "time-exhausted" });
    const again = (await (await env.internal("/internal/events", { type: "pr.closed", pr: 88, reason: "stale", lease_release: "time-exhausted" })).json()) as { result: { lease_release: { released: boolean } } };
    expect(again.result.lease_release.released).toBe(false);
  });

  it("finds the lease from the PR when the event omits it; plain closes do not release", async () => {
    const env = makeEnv();
    const t = await contributor(env, 702, "stale2");
    const lease = await claimUnsolicited(env, t);
    await env.internal("/internal/events", { type: "pr.opened", pr: 89, author: 702, lease });
    await env.internal("/internal/events", { type: "pr.closed", pr: 89 });
    expect(((await (await env.req("GET", `/api/v1/leases/${lease}`)).json()) as { state: string }).state).toBe("active");
    env.clock.advance(16_000);
    await env.internal("/internal/events", { type: "pr.closed", pr: 89, reason: "stale", lease_release: "time-exhausted" });
    expect(((await (await env.req("GET", `/api/v1/leases/${lease}`)).json()) as { state: string }).state).toBe("released");
  });
});

describe("GET /internal/leases/reassignable", () => {
  it("pages expired/released leases that are not yet reassigned", async () => {
    const env = makeEnv();
    expect((await env.app.request("/internal/leases/reassignable")).status).toBe(401);
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) {
      const t = await contributor(env, 800 + i, `r${i}`);
      const id = await claimUnsolicited(env, t);
      ids.push(id);
      await env.req("POST", `/api/v1/leases/${id}/release`, { token: t, body: { reason: "blocked-tool" } });
    }
    const t4 = await contributor(env, 810, "active1");
    const active = await claimUnsolicited(env, t4);
    const p1 = (await (await env.internal("/internal/leases/reassignable?limit=2", undefined, { method: "GET" })).json()) as { leases: { id: string; state: string; release_reason: string; reassigned: boolean }[]; next_after: string | null };
    expect(p1.leases.map((l) => l.id)).toEqual(ids.slice(0, 2));
    expect(p1.leases[0]).toMatchObject({ state: "released", release_reason: "blocked-tool", reassigned: false });
    expect(p1.next_after).toBe(ids[1]);
    const p2 = (await (await env.internal(`/internal/leases/reassignable?limit=2&after=${p1.next_after}`, undefined, { method: "GET" })).json()) as { leases: { id: string }[]; next_after: string | null };
    expect(p2.leases.map((l) => l.id)).toEqual([ids[2]]);
    expect(p2.next_after).toBeNull();
    expect([...p1.leases, ...p2.leases].map((l) => l.id)).not.toContain(active);
    expect((await env.internal("/internal/leases/reassignable?limit=501", undefined, { method: "GET" })).status).toBe(400);
    // After a reassign the lease drops out.
    env.ctx.db.prepare("UPDATE leases SET reassigned_at = ? WHERE id = ?").run(env.clock.now().toISOString(), ids[0]!);
    const p3 = (await (await env.internal("/internal/leases/reassignable", undefined, { method: "GET" })).json()) as { leases: { id: string }[] };
    expect(p3.leases.map((l) => l.id)).toEqual(ids.slice(1));
  });
});
