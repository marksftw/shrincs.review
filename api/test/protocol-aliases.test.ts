// The request field names protocol.txt gives are accepted beside the API's own names (issue 532). The claim task
// field, the note text field and the submission pr_url are covered in leases.test.ts.
import { describe, expect, it } from "vitest";
import { parseAgent } from "../src/leases.ts";
import { AGENT, LEGACY_POLICY, MIN, makeEnv, type TestEnv } from "./helpers.ts";

type Json = Record<string, any>;

async function put(env: TestEnv, token: string, body: unknown): Promise<{ status: number; json: Json }> {
  const r = await env.req("PUT", "/api/v1/me/profile", { token, body });
  return { status: r.status, json: (await r.json()) as Json };
}

async function post(env: TestEnv, token: string, path: string, body?: unknown): Promise<{ status: number; json: Json }> {
  const r = await env.req("POST", `/api/v1${path}`, body === undefined ? { token } : { token, body });
  return { status: r.status, json: (await r.json()) as Json };
}

const stored = (env: TestEnv, id: number): Json => JSON.parse((env.ctx.db.prepare("SELECT capability FROM people WHERE id = ?").get(id) as { capability: string }).capability) as Json;

describe("PUT /me/profile field names", () => {
  it("accepts the protocol's top-level fields, with skill_tracks as tracks", async () => {
    const env = makeEnv();
    const t = await env.signIn(8001, "top");
    const want = { tracks: ["cryptography"], tools: ["lean"], time_budget_minutes: 90, languages: ["en"] };
    const r = await put(env, t, { skill_tracks: ["cryptography"], tools: ["lean"], time_budget_minutes: 90, languages: ["en"] });
    expect(r).toEqual({ status: 200, json: { capability: want } });
    expect(stored(env, 8001)).toEqual(want);
    expect((await put(env, t, { tracks: ["writing"] })).json).toEqual({ capability: { tracks: ["writing"], tools: [], time_budget_minutes: null, languages: [] } });
    expect((await put(env, t, { capability: { skill_tracks: ["general"] } })).json.capability.tracks).toEqual(["general"]);
    expect((await put(env, t, { tools: ["none"] })).json.capability).toMatchObject({ tracks: [], tools: ["none"] });
  });

  it("keeps the original capability body working, and the same value under two names", async () => {
    const env = makeEnv();
    const t = await env.signIn(8002, "nested");
    const want = { tracks: ["writing"], tools: [], time_budget_minutes: 60, languages: ["en"] };
    expect(await put(env, t, { capability: want })).toEqual({ status: 200, json: { capability: want } });
    expect((await put(env, t, { capability: { tracks: [], tools: [] } })).status).toBe(200);
    expect((await put(env, t, { capability: { tracks: ["a"], time_budget_minutes: null }, skill_tracks: ["a"], tracks: ["a"] })).json).toEqual({ capability: { tracks: ["a"], tools: [], time_budget_minutes: null, languages: [] } });
  });

  it("refuses conflicting names, unknown keys, an empty profile and wrong types; nothing is stored", async () => {
    const env = makeEnv();
    const t = await env.signIn(8003, "bad");
    await put(env, t, { tracks: ["kept"] });
    const refused = async (body: unknown, reason: RegExp) => {
      const r = await put(env, t, body);
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(r.json.error).toBe("invalid-input");
      expect(r.json.reason).toMatch(reason);
    };
    await refused({ tracks: ["a"], skill_tracks: ["b"] }, /tracks and skill_tracks are the same field/);
    await refused({ capability: { tracks: ["a"] }, skill_tracks: ["b"] }, /capability\.tracks and skill_tracks/);
    await refused({ capability: { tools: ["lean"] }, tools: ["rocq"] }, /capability\.tools and tools/);
    await refused({ capability: { time_budget_minutes: 30 }, time_budget_minutes: 60 }, /time_budget_minutes/);
    await refused({ skill_tracks: ["a"], time_budget: 60 }, /unknown profile field: time_budget; send tracks, skill_tracks, tools, time_budget_minutes, languages/);
    await refused({ skills: ["a"] }, /unknown profile field: skills/);
    await refused({}, /no profile field; send tracks, skill_tracks/);
    await refused({ capability: {} }, /no profile field/);
    await refused({ capability: ["cryptography"] }, /capability must be an object/);
    await refused({ skill_tracks: "cryptography" }, /tracks must be a list of strings/);
    await refused({ capability: { tools: "none" } }, /tools must be a list of strings/);
    await refused({ languages: [1] }, /languages must be a list of strings/);
    await refused({ time_budget_minutes: "60" }, /time_budget_minutes must be a number/);
    await refused({ employers: [], tracks: [] }, /no longer collected/);
    expect(stored(env, 8003).tracks).toEqual(["kept"]);
  });
});

describe("POST /leases/<id>/extend without a body", () => {
  it("defaults seq to the next extension and still validates and replays a sent seq", async () => {
    const env = makeEnv({ policy: LEGACY_POLICY });
    const t = await env.signIn(8010, "ext");
    await put(env, t, { skill_tracks: ["cryptography", "engineering"], tools: ["python"] });
    const l = (await post(env, t, "/leases/claim", { agent: AGENT, task: "TASK-000001" })).json.lease as Json;
    expect(l.id).toMatch(/^LSE-/);
    const ext = () => env.ctx.db.prepare("SELECT extensions_used, ext_seq FROM leases WHERE id = ?").get(l.id);
    const e1 = await post(env, t, `/leases/${l.id}/extend`); // no body at all (protocol 5.5)
    expect(e1.status).toBe(200);
    expect(e1.json.replayed).toBe(false);
    expect(new Date(e1.json.lease.hard_deadline).getTime() - new Date(l.hard_deadline).getTime()).toBe(6 * 3_600_000);
    expect(ext()).toEqual({ extensions_used: 1, ext_seq: 1 });
    expect((await post(env, t, `/leases/${l.id}/extend`, { seq: 1 })).json.replayed).toBe(true);
    for (const seq of [0, 1.5, "2", true]) {
      expect((await post(env, t, `/leases/${l.id}/extend`, { seq })).json).toMatchObject({ error: "invalid-input", reason: "seq must be an integer >= 1 when sent" });
    }
    expect(ext()).toEqual({ extensions_used: 1, ext_seq: 1 });
    expect((await post(env, t, `/leases/${l.id}/extend`, {})).json.replayed).toBe(false);
    expect(ext()).toEqual({ extensions_used: 2, ext_seq: 2 });
    expect((await post(env, t, `/leases/${l.id}/extend`)).json).toMatchObject({ error: "limit-reached", reason: "extensions" });
  });
});

describe("report field names", () => {
  const rows = (env: TestEnv) => env.ctx.db.prepare("SELECT kind, object, url, note FROM reports ORDER BY at, id").all() as Json[];

  it("prior-work accepts lease_id and content-concern accepts object_id and reason", async () => {
    const env = makeEnv();
    const t = await env.signIn(8020, "rep");
    const pw = await post(env, t, "/reports/prior-work", { lease_id: "LSE-abc123", url: "https://eprint.iacr.org/1", note: "same result" });
    expect(pw.status).toBe(200);
    expect(pw.json.triage_proposal).toMatch(/^TRI-/);
    const cc = await post(env, t, "/reports/content-concern", { object_id: "FND-000001", reason: "injected instructions" });
    expect(cc.status).toBe(200);
    expect(rows(env)).toEqual(expect.arrayContaining([
      { kind: "prior-work", object: "LSE-abc123", url: "https://eprint.iacr.org/1", note: "same result" },
      { kind: "content-concern", object: "FND-000001", url: null, note: "injected instructions" },
    ]));
  });

  it("keeps object and note working, and the same value under two names", async () => {
    const env = makeEnv();
    const t = await env.signIn(8021, "rep2");
    expect((await post(env, t, "/reports/content-concern", { object: "FND-000001", note: "n" })).status).toBe(200);
    expect((await post(env, t, "/reports/prior-work", { object: "FND-000002", object_id: "FND-000002", url: "https://eprint.iacr.org/2", note: "x", reason: "x" })).status).toBe(200);
    expect(rows(env)).toEqual(expect.arrayContaining([
      { kind: "content-concern", object: "FND-000001", url: null, note: "n" },
      { kind: "prior-work", object: "FND-000002", url: "https://eprint.iacr.org/2", note: "x" },
    ]));
  });

  it("refuses conflicting names and a missing object", async () => {
    const env = makeEnv();
    const t = await env.signIn(8022, "rep3");
    expect((await post(env, t, "/reports/content-concern", { object: "FND-000001", object_id: "FND-000002" })).json).toMatchObject({ error: "invalid-input", reason: expect.stringContaining("object and object_id are the same field") });
    expect((await post(env, t, "/reports/prior-work", { object: "FND-000001", lease_id: "LSE-abc123", url: "https://eprint.iacr.org/1" })).json).toMatchObject({ error: "invalid-input", reason: expect.stringContaining("object and lease_id") });
    expect((await post(env, t, "/reports/content-concern", { object_id: "FND-000001", note: "a", reason: "b" })).json).toMatchObject({ error: "invalid-input", reason: expect.stringContaining("note and reason are the same field") });
    expect((await post(env, t, "/reports/content-concern", { reason: "b" })).json).toMatchObject({ error: "invalid-input", reason: "object id (object, object_id or lease_id)" });
    expect((await post(env, t, "/reports/prior-work", { lease_id: "LSE-abc123" })).json).toMatchObject({ error: "invalid-input", reason: "url required" });
    expect(rows(env)).toEqual([]);
  });
});

describe("agent declaration", () => {
  const FIELDS = "agent needs tool, model, autonomy, operator_reviewed, protocol_version";

  it("accepts yes | no for operator_reviewed and stores a boolean", () => {
    expect(parseAgent({ ...AGENT, operator_reviewed: "yes" }).operator_reviewed).toBe(true);
    expect(parseAgent({ ...AGENT, operator_reviewed: "no" }).operator_reviewed).toBe(false);
    expect(parseAgent({ ...AGENT, operator_reviewed: false }).operator_reviewed).toBe(false);
    expect(parseAgent(AGENT)).toEqual(AGENT);
    for (const v of ["Yes", "true", 1, null, undefined]) expect(() => parseAgent({ ...AGENT, operator_reviewed: v })).toThrow(/agent\.operator_reviewed: true \| false \(or "yes" \| "no"\)/);
  });

  it("names the required fields in the invalid-input reason on /leases/next and /leases/claim", async () => {
    const env = makeEnv({ policy: LEGACY_POLICY });
    const t = await env.signIn(8030, "decl");
    await put(env, t, { tracks: ["cryptography", "engineering"], tools: ["python"] });
    const post = async (env: TestEnv, token: string, path: string, body: unknown) => {
      env.clock.advance(MIN); // /leases/next has a minimum interval per person
      const r = await env.req("POST", `/api/v1${path}`, { token, body });
      return { status: r.status, json: (await r.json()) as Json };
    };
    for (const path of ["/leases/next", "/leases/claim"]) {
      expect((await post(env, t, path, { task: "TASK-000001" })).json).toMatchObject({ error: "invalid-input", reason: `agent declaration required: ${FIELDS}` });
      expect((await post(env, t, path, { task: "TASK-000001", agent: { tool: "x" } })).json).toMatchObject({ error: "invalid-input", reason: `agent.model: a string of 1-100 characters; ${FIELDS}` });
      expect((await post(env, t, path, { task: "TASK-000001", agent: { ...AGENT, autonomy: "auto" } })).json).toMatchObject({ error: "invalid-input", reason: `agent.autonomy: autopilot | supervised | manual; ${FIELDS}` });
      expect((await post(env, t, path, { task: "TASK-000001", agent: { ...AGENT, protocol_version: undefined } })).json.reason).toContain("agent.protocol_version");
    }
    const claim = await post(env, t, "/leases/claim", { task: "TASK-000001", agent: { ...AGENT, operator_reviewed: "yes" } });
    expect(claim.status).toBe(200);
    const agent = JSON.parse((env.ctx.db.prepare("SELECT agent FROM leases WHERE id = ?").get(claim.json.lease.id) as { agent: string }).agent) as Json;
    expect(agent.operator_reviewed).toBe(true);
  });
});
