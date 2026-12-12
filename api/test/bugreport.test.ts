// Platform bug reports (session 16): POST /api/v1/reports/bug and MCP report_bug.
import { describe, expect, it } from "vitest";
import { all } from "../src/db.ts";
import { BUG_LIMITS, redact, validateBug, type IssueFiler } from "../src/bugreport.ts";
import { makeEnv, type TestEnv } from "./helpers.ts";

const BUG = {
  title: "POST /api/v1/leases/claim returns 500 for review tasks", component: "leases", severity: "major",
  steps: "1. next_task kind=review\n2. claim TASK-000412", expected: "201 with a lease", actual: "500 internal",
  request_ids: ["req_Ab12Cd34Ef"], task_id: "TASK-000412", endpoint: "POST /api/v1/leases/claim", http_status: "500",
  error_body: '{"error":"internal","token":"ghp_abcdefghijklmnopqrstuvwxyz0123456789"}', agent_model: "claude-opus-5-5", frequency: "always",
};

class FakeFiler implements IssueFiler {
  write = true;
  issues: { number: number; url: string; title: string; labels: string[]; body: string }[] = [];
  comments: { issue: number; body: string }[] = [];
  async hasIssuesWrite() { return this.write; }
  async searchOpenBugs() { return this.issues; }
  async create(title: string, body: string, labels: string[]) {
    const number = this.issues.length + 1;
    const url = `https://github.com/shrincsnet/shrincs.review/issues/${number}`;
    this.issues.push({ number, url, title, labels, body });
    return { number, url };
  }
  async comment(issue: number, body: string) { this.comments.push({ issue, body }); return { url: `x#${this.comments.length}` }; }
}

async function setup(): Promise<{ env: TestEnv; token: string; filer: FakeFiler }> {
  const env = makeEnv();
  const filer = new FakeFiler();
  env.ctx.issueFiler = filer;
  const token = await env.signIn(501, "reporter1");
  return { env, token, filer };
}

describe("bug report validation and redaction", () => {
  it("rejects missing, unknown and over-long fields and bad enums", () => {
    expect(() => validateBug({ ...BUG, title: undefined })).toThrow(/title required/);
    expect(() => validateBug({ ...BUG, extra: "x" })).toThrow(/unknown field/);
    expect(() => validateBug({ ...BUG, component: "nope" })).toThrow(/component/);
    expect(() => validateBug({ ...BUG, steps: "x".repeat(4001) })).toThrow(/steps/);
    expect(() => validateBug({ ...BUG, urls: ["https://github.com/bitcoin/bips/pull/2407"] })).toThrow(/shrincsnet/);
  });
  it("strips tokens, keys, cookies, emails and says what it removed", () => {
    const { clean, removed } = redact(validateBug({ ...BUG, environment: "me@example.com cookie=abcdef123456 Bearer abcdefghijklmnopqrstuvwxyz", steps: "-----BEGIN PRIVATE KEY-----\nMIIabc\n-----END PRIVATE KEY-----" }));
    const all = JSON.stringify(clean);
    for (const bad of ["ghp_abc", "me@example.com", "abcdef123456", "MIIabc", "abcdefghijklmnopqrstuvwxyz"]) expect(all).not.toContain(bad);
    expect(removed.map((r) => r.kind)).toEqual(expect.arrayContaining(["GitHub token", "email address", "private key block", "cookie or session"]));
  });
});

describe("POST /api/v1/reports/bug", () => {
  it("needs auth", async () => {
    const { env } = await setup();
    expect((await env.req("POST", "/api/v1/reports/bug", { body: BUG })).status).toBe(401);
  });
  it("files an issue with labels and server facts, then +1s a near-identical one", async () => {
    const { env, token, filer } = await setup();
    const r = await env.req("POST", "/api/v1/reports/bug", { token, body: BUG });
    expect(r.status).toBe(200);
    const j = (await r.json()) as Record<string, unknown>;
    expect(j).toMatchObject({ filed: true, issue_number: 1 });
    const issue = filer.issues[0];
    expect(issue?.labels).toEqual(["bug", "reported-via-api", "component:leases"]);
    expect(issue?.title).toBe("bug: leases: POST /api/v1/leases/claim returns 500 for review tasks");
    expect(issue?.body).toContain("`reporter1`");
    expect(issue?.body).toContain("req_Ab12Cd34Ef");
    expect(issue?.body).not.toContain("ghp_");
    expect(issue?.body).toMatch(/Redacted before filing/);
    const dup = (await (await env.req("POST", "/api/v1/reports/bug", { token, body: { ...BUG, title: "POST /api/v1/leases/claim returns 500 for review tasks!" } })).json()) as Record<string, unknown>;
    expect(dup).toMatchObject({ filed: false, duplicate_of: issue?.url });
    expect(filer.comments.length).toBe(1);
    const again = (await (await env.req("POST", "/api/v1/reports/bug", { token, body: BUG })).json()) as Record<string, unknown>;
    expect(again.comment_url).toBeNull();
    expect(filer.comments.length).toBe(1);
    expect(all(env.ctx.db, "SELECT op FROM audit WHERE op LIKE 'report.bug.%'").length).toBe(3);
  });
  it("falls back to a gh command and form URL without issues: write", async () => {
    const { env, token, filer } = await setup();
    filer.write = false;
    const j = (await (await env.req("POST", "/api/v1/reports/bug", { token, body: BUG })).json()) as Record<string, string>;
    expect(j.filed).toBe(false);
    expect(j.reason).toBe("github-app-lacks-issues-write");
    expect(j.gh_command).toMatch(/^gh issue create --repo shrincsnet\/shrincs\.review /);
    expect(j.form_url).toMatch(/^https:\/\/github\.com\/shrincsnet\/shrincs\.review\/issues\/new\?template=bug\.yml/);
    expect(filer.issues.length).toBe(0);
  });
  it("rate-limits per person per day", async () => {
    const { env, token } = await setup();
    for (let i = 0; i < BUG_LIMITS.perPersonPerDay; i++) expect((await env.req("POST", "/api/v1/reports/bug", { token, body: { ...BUG, title: `distinct problem number ${i} in area ${"xyz".repeat(i + 1)}` } })).status).toBe(200);
    expect((await env.req("POST", "/api/v1/reports/bug", { token, body: { ...BUG, title: "yet another unrelated thing" } })).status).toBe(429);
  });
});

describe("MCP report_bug", () => {
  const H = { accept: "application/json, text/event-stream", "content-type": "application/json", "mcp-protocol-version": "2025-06-18" };
  async function call(env: TestEnv, args: unknown, token?: string) {
    const r = await env.req("POST", "/api/v1/mcp", { key: null, headers: { ...H, ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "report_bug", arguments: args } } });
    const j = (await r.json()) as { result?: { content: { text: string }[] }; error?: { code: number } };
    return j.error ? { error: j.error } : { data: JSON.parse(j.result?.content[0]?.text ?? "null") as Record<string, unknown> };
  }
  it("without auth never files and returns the markdown, gh command and form URL", async () => {
    const { env, filer } = await setup();
    const r = await call(env, BUG);
    expect(r.data).toMatchObject({ filed: false });
    expect(String(r.data?.body)).toContain("### Steps to reproduce");
    expect(String(r.data?.gh_command)).toContain("gh issue create");
    expect(filer.issues.length).toBe(0);
  });
  it("with a bearer files through the API path; bad input is InvalidParams", async () => {
    const { env, token, filer } = await setup();
    expect((await call(env, BUG, token)).data).toMatchObject({ filed: true });
    expect(filer.issues.length).toBe(1);
    expect((await call(env, { ...BUG, severity: "huge" }, token)).error?.code).toBe(-32602);
  });
  it("lists the report-bug prompt", async () => {
    const { env } = await setup();
    const r = await env.req("POST", "/api/v1/mcp", { key: null, headers: H, body: { jsonrpc: "2.0", id: 2, method: "prompts/get", params: { name: "report-bug", arguments: {} } } });
    expect(JSON.stringify(await r.json())).toContain("X-Request-Id");
  });
});
