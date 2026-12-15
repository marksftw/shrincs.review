import { describe, expect, it } from "vitest";
import { checkMaintainerFresh, checkOriginAndCsrf, type Auth } from "../src/auth.ts";
import { allAudit } from "../src/audit.ts";
import { makeEnv, MIN } from "./helpers.ts";

describe("device flow sign-in", () => {
  it("issues project tokens, computes tier, never logs device_code or tokens", async () => {
    const env = makeEnv();
    const start = await env.req("POST", "/api/v1/auth/device/start", { key: null });
    expect(start.status).toBe(200);
    expect(start.headers.get("x-robots-tag")).toContain("noindex");
    const s = (await start.json()) as Record<string, unknown>;
    expect(s.user_code).toBe("ABCD-1234");
    expect(s).not.toHaveProperty("device_code");
    const pending = await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s.poll_token }, key: null })).json();
    expect(pending).toMatchObject({ status: "pending" });

    env.gh.next = env.gh.addUser(100, "alice");
    const s2 = (await (await env.req("POST", "/api/v1/auth/device/start", { key: null })).json()) as { poll_token: string };
    const ok = (await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s2.poll_token }, key: null })).json()) as Record<string, unknown>;
    expect(ok.status).toBe("ok");
    expect(ok.tier).toBe("T1");
    expect(String(ok.access_token)).toMatch(/^shr_at_/);
    // replay of the same poll returns the same result (in-memory only)
    const again = (await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s2.poll_token }, key: null })).json()) as Record<string, unknown>;
    expect(again.access_token).toBe(ok.access_token);

    const log = JSON.stringify(allAudit(env.ctx.db));
    expect(log).not.toContain("dc_");
    expect(log).not.toContain(String(ok.access_token));
    expect(log).not.toContain(String(ok.refresh_token));
    expect(log).not.toContain(String(s2.poll_token));
    expect(log).not.toContain("203.0.113.7");
    const raw = JSON.stringify(env.ctx.db.prepare("SELECT * FROM sessions").all());
    expect(raw).not.toContain(String(ok.access_token));

    const me = (await (await env.req("GET", "/api/v1/me", { token: String(ok.access_token) })).json()) as Record<string, unknown>;
    expect(me).toMatchObject({ id: 100, login: "alice", tier: "T1", badge: false });
  });

  it("puts young accounts at T0 and refuses leases; an old account without public contributions is T1 (tiers-3)", async () => {
    const env = makeEnv();
    const t = await env.signIn(101, "newbie", { ageDays: 20 });
    const me = (await (await env.req("GET", "/api/v1/me", { token: t })).json()) as { tier: string };
    expect(me.tier).toBe("T0");
    const r = await env.req("POST", "/api/v1/leases/next", { token: t, body: { agent: { tool: "x", model: "y", autonomy: "manual", operator_reviewed: true, protocol_version: "0.1.0" } } });
    expect(r.status).toBe(403);
    expect(await r.json()).toMatchObject({ error: "not-eligible", reason: "tier" });
    const t2 = await env.signIn(102, "quiet", { contributions: 2 });
    expect(((await (await env.req("GET", "/api/v1/me", { token: t2 })).json()) as { tier: string }).tier).toBe("T1");
    const t3 = await env.signIn(103, "silent", { contributions: 0 });
    expect(((await (await env.req("GET", "/api/v1/me", { token: t3 })).json()) as { tier: string }).tier).toBe("T1");
  });

  it("refresh rotates tokens, reuse revokes the session; sessions list and revoke", async () => {
    const env = makeEnv();
    env.gh.next = env.gh.addUser(100, "alice");
    const s = (await (await env.req("POST", "/api/v1/auth/device/start", { key: null })).json()) as { poll_token: string };
    const ok = (await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s.poll_token }, key: null })).json()) as Record<string, string>;
    const r1 = (await (await env.req("POST", "/api/v1/auth/refresh", { body: { refresh_token: ok.refresh_token }, key: null })).json()) as Record<string, string>;
    expect(r1.access_token).not.toBe(ok.access_token);
    expect((await env.req("GET", "/api/v1/me", { token: ok.access_token })).status).toBe(401);
    expect((await env.req("GET", "/api/v1/me", { token: r1.access_token })).status).toBe(200);
    const list = (await (await env.req("GET", "/api/v1/auth/sessions", { token: r1.access_token })).json()) as { sessions: { session_id: string }[] };
    expect(list.sessions).toHaveLength(1);
    // rotate once more, then reuse the first rotated token after the replay window: session revoked
    const r2 = (await (await env.req("POST", "/api/v1/auth/refresh", { body: { refresh_token: r1.refresh_token }, key: null })).json()) as Record<string, string>;
    env.clock.advance(11 * MIN);
    const reuse = await env.req("POST", "/api/v1/auth/refresh", { body: { refresh_token: r1.refresh_token }, key: null });
    expect(reuse.status).toBe(401);
    expect((await env.req("GET", "/api/v1/me", { token: r2.access_token })).status).toBe(401);

    const t = await env.signIn(100, "alice");
    const sid = ((await (await env.req("GET", "/api/v1/auth/sessions", { token: t })).json()) as { sessions: { session_id: string }[] }).sessions[0]?.session_id;
    const del = await env.req("DELETE", `/api/v1/auth/sessions/${sid}`, { token: t });
    expect(del.status).toBe(200);
    expect((await env.req("GET", "/api/v1/me", { token: t })).status).toBe(401);
  });

  it("a delayed poll retry after a refresh does not hand back the retired refresh token (ADR 5060)", async () => {
    const env = makeEnv();
    env.gh.next = env.gh.addUser(101, "bob");
    const s = (await (await env.req("POST", "/api/v1/auth/device/start", { key: null })).json()) as { poll_token: string };
    const ok = (await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s.poll_token }, key: null })).json()) as Record<string, string>;
    const r1 = (await (await env.req("POST", "/api/v1/auth/refresh", { body: { refresh_token: ok.refresh_token }, key: null })).json()) as Record<string, string>;
    const late = await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s.poll_token }, key: null });
    expect(late.status).toBe(400);
    expect(await late.text()).not.toContain(ok.refresh_token);
    // the session stays valid; the refreshed tokens keep working
    expect((await env.req("GET", "/api/v1/me", { token: r1.access_token })).status).toBe(200);
  });

  describe("refresh replay window and reuse detection (ADR 5060)", () => {
    async function session() {
      const env = makeEnv();
      env.gh.next = env.gh.addUser(100, "alice");
      const s = (await (await env.req("POST", "/api/v1/auth/device/start", { key: null })).json()) as { poll_token: string };
      const ok = (await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s.poll_token }, key: null })).json()) as Record<string, string>;
      const refresh = async (t: string) => env.req("POST", "/api/v1/auth/refresh", { body: { refresh_token: t }, key: null });
      return { env, ok, refresh };
    }
    const revokes = (env: ReturnType<typeof makeEnv>) => allAudit(env.ctx.db).filter((a) => a.op === "auth.session.revoke" && a.reason === "refresh-token-reuse").length;

    it("inside the window, one quick retry gets the same tokens; a second reuse revokes the session", async () => {
      const { env, ok, refresh } = await session();
      const r1 = (await (await refresh(ok.refresh_token!)).json()) as Record<string, string>;
      env.clock.advance(30_000);
      const retry = await refresh(ok.refresh_token!);
      expect(retry.status).toBe(200);
      expect(((await retry.json()) as Record<string, string>).refresh_token).toBe(r1.refresh_token);
      expect((await refresh(ok.refresh_token!)).status).toBe(401);
      expect(revokes(env)).toBe(1);
      expect((await env.req("GET", "/api/v1/me", { token: r1.access_token })).status).toBe(401);
    });

    it("inside the window, a replay after the new refresh token was already used revokes the session", async () => {
      const { env, ok, refresh } = await session();
      const r1 = (await (await refresh(ok.refresh_token!)).json()) as Record<string, string>;
      const r2 = (await (await refresh(r1.refresh_token!)).json()) as Record<string, string>;
      expect((await refresh(ok.refresh_token!)).status).toBe(401);
      expect((await env.req("GET", "/api/v1/me", { token: r2.access_token })).status).toBe(401);
    });

    it("just outside the window (61 s; it used to be 10 min) a reused token revokes instead of returning tokens", async () => {
      const { env, ok, refresh } = await session();
      const r1 = (await (await refresh(ok.refresh_token!)).json()) as Record<string, string>;
      env.clock.advance(61_000);
      const late = await refresh(ok.refresh_token!);
      expect(late.status).toBe(401);
      expect(await late.json()).toMatchObject({ reason: "refresh-token-invalid" });
      expect(revokes(env)).toBe(1);
      expect((await env.req("GET", "/api/v1/me", { token: r1.access_token })).status).toBe(401);
      expect((await refresh(r1.refresh_token!)).status).toBe(401);
    });

    it("reuse of any earlier generation (not just the previous one) revokes the session", async () => {
      const { env, ok, refresh } = await session();
      const r1 = (await (await refresh(ok.refresh_token!)).json()) as Record<string, string>;
      env.clock.advance(2 * MIN);
      const r2 = (await (await refresh(r1.refresh_token!)).json()) as Record<string, string>;
      env.clock.advance(2 * MIN);
      const r3 = (await (await refresh(r2.refresh_token!)).json()) as Record<string, string>;
      env.clock.advance(2 * MIN);
      expect((await refresh(ok.refresh_token!)).status).toBe(401); // three generations back
      expect(revokes(env)).toBe(1);
      expect((await env.req("GET", "/api/v1/me", { token: r3.access_token })).status).toBe(401);
    });
  });

  it("recheck-tier is limited to once per UTC day and promotes when eligible", async () => {
    const env = makeEnv();
    const t = await env.signIn(103, "late", { ageDays: 89 });
    expect(((await (await env.req("GET", "/api/v1/me", { token: t })).json()) as { tier: string }).tier).toBe("T0");
    env.clock.advance(13 * 3_600_000);
    const r = await env.req("POST", "/api/v1/auth/recheck-tier", { token: t });
    expect(await r.json()).toMatchObject({ tier: "T1", changed: true });
    const r2 = await env.req("POST", "/api/v1/auth/recheck-tier", { token: t });
    expect(r2.status).toBe(429);
    expect(((await r2.json()) as { retry_after: number }).retry_after).toBeGreaterThan(0);
  });

  it("maintainer checks: role + roster + 15 min freshness + Origin/CSRF for cookies", async () => {
    const env = makeEnv();
    const m = await env.browserSignIn(1, "maint");
    const ctrl = (headers: Record<string, string>) => env.req("POST", "/api/v1/admin/control", { headers: { cookie: m.cookie, ...headers }, body: { action: "mode", mode: "degraded-no-leases", reason: "load test" } });
    expect((await ctrl({})).status).toBe(401); // no Origin
    expect(await (await ctrl({ origin: "https://evil.example", "x-csrf-token": m.csrf })).json()).toMatchObject({ reason: "origin-mismatch" });
    expect(await (await ctrl({ origin: "https://shrincs.review", "x-csrf-token": "nope" })).json()).toMatchObject({ reason: "csrf-token-invalid" });
    const ok = await ctrl({ origin: "https://shrincs.review", "x-csrf-token": m.csrf });
    expect(ok.status).toBe(200);
    env.clock.advance(16 * MIN);
    const stale = await ctrl({ origin: "https://shrincs.review", "x-csrf-token": m.csrf });
    expect(await stale.json()).toMatchObject({ error: "unauthenticated", reason: "maintainer-sign-in-stale" });

    // device-flow session of a maintainer is not a maintainer token
    const dev = await env.signIn(1, "maint");
    const r = await env.req("POST", "/api/v1/admin/control", { token: dev, body: { action: "mode", mode: "normal", reason: "x" } });
    expect(await r.json()).toMatchObject({ error: "not-eligible", reason: "maintainer-role-required" });

    // unit-level checks
    const fake = { session: { role: "maintainer", authenticated_at: env.clock.now().toISOString(), csrf_hash: null }, person: 1, viaCookie: true } as unknown as Auth;
    expect(() => checkMaintainerFresh(env.ctx, fake)).not.toThrow();
    expect(() => checkOriginAndCsrf(env.ctx, fake, "https://shrincs.review", "x")).toThrow();
    expect(() => checkOriginAndCsrf(env.ctx, { ...fake, viaCookie: false }, undefined, undefined)).not.toThrow();
  });
});

describe("an agent revokes its own device session (session 22)", () => {
  it("DELETE /api/v1/auth/sessions/current, /<session_id>, and the /auth/sessions alias all work with the bearer token", async () => {
    const env = makeEnv();
    // current: no ID needed
    const t1 = await env.signIn(100, "alice");
    const list = (await (await env.req("GET", "/api/v1/auth/sessions", { token: t1 })).json()) as { sessions: { session_id: string; channel: string; current: boolean }[] };
    expect(list.sessions[0]).toMatchObject({ current: true });
    const cur = await env.req("DELETE", "/api/v1/auth/sessions/current", { token: t1 });
    expect(cur.status).toBe(200);
    expect(((await cur.json()) as { session_id: string }).session_id).toBe(list.sessions[0]?.session_id);
    expect((await env.req("GET", "/api/v1/me", { token: t1 })).status).toBe(401);

    // explicit ID from device/poll's session_id
    env.gh.next = env.gh.addUser(101, "bob");
    const s = (await (await env.req("POST", "/api/v1/auth/device/start", { key: null })).json()) as { poll_token: string };
    const r = (await (await env.req("POST", "/api/v1/auth/device/poll", { body: { poll_token: s.poll_token }, key: null })).json()) as { access_token: string; session_id: string };
    expect(r.session_id).toMatch(/^ses_/);
    const byId = await env.req("DELETE", `/api/v1/auth/sessions/${r.session_id}`, { token: r.access_token });
    expect(byId.status).toBe(200);
    expect((await env.req("GET", "/api/v1/me", { token: r.access_token })).status).toBe(401);

    // alias without /api/v1 (Part 13 lists paths relative to the base; /auth/* also reaches the API)
    const t3 = await env.signIn(102, "carol");
    const sid = ((await (await env.req("GET", "/auth/sessions", { token: t3 })).json()) as { sessions: { session_id: string }[] }).sessions[0]?.session_id;
    expect((await env.req("DELETE", `/auth/sessions/${sid}`, { token: t3 })).status).toBe(200);
    expect((await env.req("GET", "/api/v1/me", { token: t3 })).status).toBe(401);

    // someone else's session or a wrong ID: 404 with a hint
    const t4 = await env.signIn(103, "dave");
    const miss = await env.req("DELETE", `/api/v1/auth/sessions/${r.session_id}`, { token: t4 });
    expect(miss.status).toBe(404);
    expect(JSON.stringify(await miss.json())).toContain("sessions/current");
  });
});
