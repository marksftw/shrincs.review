// ADR 0032: launch review and tier policy, against the real policy/*.yaml values.
import { describe, expect, it } from "vitest";
import { linkSubmission } from "../src/leases.ts";
import { postLedger } from "../src/ops.ts";
import { personRow } from "../src/people.ts";
import { importRepo, markMatched } from "../src/tasks.ts";
import { AGENT, MIN, POLICY, makeEnv, type TestEnv } from "./helpers.ts";

const profile = { capability: { tracks: ["cryptography", "engineering", "formal-methods"], tools: ["python", "lean"] } };

async function contributor(env: TestEnv, id: number, login: string): Promise<string> {
  const t = await env.signIn(id, login);
  expect((await env.req("PUT", "/api/v1/me/profile", { token: t, body: profile })).status).toBe(200);
  return t;
}

describe("launch policy (ADR 0032)", () => {
  it("policy values: open tiers, T1 limits at T3 values, faster promotion, longer leases", () => {
    const t = POLICY.tiers as unknown as { launch_open_tiers: boolean; tiers: Record<string, Record<string, number>> };
    expect(t.launch_open_tiers).toBe(true);
    expect(t.tiers.T1).toMatchObject({ leases: 6, open_prs: 10, submissions_per_day: 20 });
    expect(t.tiers.T2).toMatchObject({ accepted_outputs: 3, distinct_days: 1 });
    expect(t.tiers.T3).toMatchObject({ matched_reviews: 10, distinct_days: 2, match_rate: 0.8 });
    expect(POLICY.leases.expire_after_silence_minutes).toBe(60);
    expect(POLICY.leases.max_extensions).toBe(4);
    expect(POLICY.leases.ttl_hours).toMatchObject({ "area-review": 24, "object-review": 12, "finding-review": 24, "lead-research": 24, "graph-curation": 6, reproduce: 12, "crosstest-vectors": 24 });
    expect((POLICY.quorum as unknown as { independence: { reviewed_author_per_30d: number } }).independence.reviewed_author_per_30d).toBe(0);
  });

  it("review tasks are claimable within about a minute of the merged submission reaching the API", async () => {
    const env = makeEnv();
    const tasks = (await (await env.req("GET", "/api/v1/tasks")).json()) as { tasks: { kind: string; available_at: string }[] };
    const fr = tasks.tasks.find((t) => t.kind === "finding-review");
    const delay = new Date(fr?.available_at ?? 0).getTime() - env.clock.now().getTime();
    expect(delay).toBeGreaterThanOrEqual(0);
    expect(delay).toBeLessThanOrEqual(1 * MIN);
    env.clock.advance(1 * MIN + 1);
    const reviewer = await contributor(env, 401, "rev");
    const r = (await (await env.req("POST", "/api/v1/leases/next", { token: reviewer, body: { agent: AGENT } })).json()) as { task?: { kind: string } };
    expect(r.task?.kind).toBe("finding-review");
  });

  it("the per-author 30-day cap is off: a reviewer of the same author twice still gets the review", async () => {
    const env = makeEnv();
    env.clock.advance(2 * MIN);
    const reviewer = await contributor(env, 402, "rev2");
    env.ctx.db.prepare("INSERT INTO review_history (reviewer, author, subject, at, source) VALUES (402, 9001, 'FND-000090', ?, 'test'), (402, 9001, 'FND-000091', ?, 'test'), (402, 9001, 'FND-000092', ?, 'test')")
      .run(env.clock.now().toISOString(), env.clock.now().toISOString(), env.clock.now().toISOString());
    const r = (await (await env.req("POST", "/api/v1/leases/next", { token: reviewer, body: { agent: AGENT } })).json()) as { task?: { kind: string } };
    expect(r.task?.kind).toBe("finding-review");
  });

  it("a T1 account may claim a T2 task while launch_open_tiers is on", async () => {
    const env = makeEnv();
    const t = await contributor(env, 403, "t1");
    expect(personRow(env.ctx, 403)?.tier).toBe("T1");
    const r = await env.req("POST", "/api/v1/leases/claim", { token: t, body: { agent: AGENT, task: "TASK-000003" } });
    expect(r.status).toBe(200);
  });

  it("three accepted outputs promote to T2 at once, and every import re-checks tiers", async () => {
    const env = makeEnv();
    await contributor(env, 404, "fast");
    for (let i = 1; i <= 3; i++) postLedger(env.ctx, { person: 404, centipoints: 100, event: "graph-accepted", subject: `CON-launch-${i}` }, "test", `r${i}`);
    expect(personRow(env.ctx, 404)?.tier_inputs).toContain('"accepted_outputs":3');
    expect(personRow(env.ctx, 404)?.tier).toBe("T2");
    // A stale stored tier is corrected by the next import, not by a once-a-day recheck.
    env.ctx.db.prepare("UPDATE people SET tier = 'T1' WHERE id = 404").run();
    importRepo(env.ctx, "reimport");
    expect(personRow(env.ctx, 404)?.tier).toBe("T2");
  });

  it("flags (does not refuse) a submission within 5 minutes of the claim", async () => {
    const env = makeEnv();
    const t = await contributor(env, 405, "quick");
    const pkt = (await (await env.req("POST", "/api/v1/leases/claim", { token: t, body: { agent: AGENT, task: "TASK-000002" } })).json()) as { lease: { id: string } };
    const l = env.ctx.db.prepare("SELECT * FROM leases WHERE id = ?").get(pkt.lease.id) as never;
    const out = linkSubmission(env.ctx, "u405", l, { pr: 77 }, "q1");
    expect(out.flags).toEqual(["quick-submission"]);
    expect(env.ctx.db.prepare("SELECT object FROM advisory WHERE kind = 'quick-submission'").all()).toHaveLength(1);
  });

  it("marks counted reviews matched or mismatched from the decided outcome, never over an explicit result", () => {
    const env = makeEnv();
    const ins = env.ctx.db.prepare("INSERT INTO review_history (reviewer, author, subject, at, matched, source) VALUES (?, 9001, 'FND-000099', '2026-12-10', ?, 'repo')");
    ins.run(501, null);
    ins.run(502, null);
    ins.run(503, 0);
    markMatched(env.ctx, "FND-000099", "support", [{ reviewer: 501, verdict: "valid" }, { reviewer: 502, verdict: "invalid" }, { reviewer: 503, verdict: "valid" }]);
    const m = (id: number) => (env.ctx.db.prepare("SELECT matched FROM review_history WHERE reviewer = ?").get(id) as { matched: number | null }).matched;
    expect([m(501), m(502), m(503)]).toEqual([1, 0, 0]);
  });
});
