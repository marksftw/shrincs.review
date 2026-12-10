// End-to-end-ish: a signed GitHub webhook through the webhook-ingest Lambda handler with fakes, reaching a fake
// Task API that verifies the internal HMAC with the shared `verifyInternal`.
import { describe, expect, it } from "vitest";
import { verifyInternal } from "../../../checker/src/internal-hmac.ts";
import { FakeInvoker, MemoryObjectStore, MemoryQueue, StaticSecrets, fakeFetch, jsonResponse } from "../lib/fakes.ts";
import { signGithub, sideRoutesFor, toApiEvent } from "../webhook-ingest/core.ts";
import { configFromEnv, makeWebhookHandler, REQUIRED_ENV } from "../webhook-ingest/main.ts";

const WEBHOOK = "whsec-test";
const HMAC = "internal-hmac-test";
const NOW = new Date("2026-12-10T12:00:00Z");
const REPO = "shrincsnet/shrincs.review";

const env = {
  WEBHOOK_SECRET_ARN: "arn:webhook", AUDIT_BUCKET: "audit-bucket", JOB_QUEUE_URL: "https://sqs/jobs", ORCHESTRATOR_QUEUE_URL: "https://sqs/orch",
  HYGIENE_FUNCTION_NAME: "shrincs-review-hygiene", MERGE_QUEUE_FUNCTION_NAME: "shrincs-review-merge-queue", SITE_DEPLOYER_FUNCTION_NAME: "shrincs-review-site-deployer",
  TASK_API_BASE: "https://staging.shrincs.test", INTERNAL_HMAC_SECRET_ARN: "arn:hmac", CONTENT_REPO: REPO, PLATFORM_REPO: REPO, AWS_REGION: "us-east-1",
};

function world(apiStatus = 200) {
  const received: { delivery: string; body: Record<string, unknown> }[] = [];
  const f = fakeFetch((r) => {
    if (r.url.origin !== env.TASK_API_BASE || r.url.pathname !== "/internal/events") return undefined;
    const v = verifyInternal(HMAC, { timestamp: r.headers["x-shrincs-timestamp"], delivery: r.headers["x-shrincs-delivery"], signature: r.headers["x-shrincs-signature-256"] }, r.body, NOW);
    if (!v.ok) return jsonResponse({ error: "unauthenticated", reason: v.reason }, 401);
    if (apiStatus !== 200) return jsonResponse({ error: "unavailable" }, apiStatus);
    received.push({ delivery: v.delivery, body: JSON.parse(r.body) });
    return jsonResponse({ delivery: v.delivery, result: {} });
  });
  const store = new MemoryObjectStore();
  const queue = new MemoryQueue();
  const invoker = new FakeInvoker();
  const secrets = new StaticSecrets({ "arn:webhook": WEBHOOK, "arn:hmac": HMAC });
  const h = makeWebhookHandler(configFromEnv(env), { secrets, store, queue, invoker, fetch: f, sleep: async () => {}, now: () => NOW, logger: { debug() {}, info() {}, warn() {}, error() {}, child() { return this; } } });
  return { h, received, store, queue, invoker, secrets, f };
}

function event(name: string, payload: unknown, delivery: string, secret = WEBHOOK) {
  const body = JSON.stringify(payload);
  return { headers: { "X-GitHub-Event": name, "X-GitHub-Delivery": delivery, "X-Hub-Signature-256": signGithub(secret, body), "Content-Type": "application/json" }, body, isBase64Encoded: false };
}

const repository = { full_name: REPO, default_branch: "main" };
const pr = (action: string, extra: Record<string, unknown> = {}) => ({
  action, repository, sender: { id: 7, login: "alice" },
  pull_request: { number: 12, title: "FND-000001 sec: x", state: action === "closed" ? "closed" : "open", merged: false, head: { sha: "a".repeat(40), ref: "t/TASK-000001/1/FND-000001", repo: { full_name: "alice/shrincs.review" } }, base: { ref: "main" }, user: { id: 7, login: "alice" }, ...extra },
});

describe("webhook-ingest main", () => {
  it("exports REQUIRED_ENV and rejects missing configuration", () => {
    expect(REQUIRED_ENV).toContain("WEBHOOK_SECRET_ARN");
    expect(() => configFromEnv({ ...env, AUDIT_BUCKET: undefined })).toThrow(/AUDIT_BUCKET/);
  });

  it("push to main: audit marker, signed /internal/events verified by the Task API, job queued", async () => {
    const w = world();
    const r = await w.h(event("push", { ref: "refs/heads/main", before: "0".repeat(40), after: "b".repeat(40), repository, sender: { id: 1, login: "maint" } }, "11111111-2222-3333-4444-555555555555"));
    expect(r.statusCode).toBe(202);
    expect(JSON.parse(r.body)).toEqual({ outcome: "accepted" });
    expect(w.received).toEqual([{ delivery: "11111111-2222-3333-4444-555555555555", body: { type: "push", ref: "refs/heads/main", after: "b".repeat(40), repo: REPO } }]);
    expect(w.store.objects.has("audit-bucket/audit/11111111-2222-3333-4444-555555555555")).toBe(true);
    expect(w.queue.json(env.JOB_QUEUE_URL)).toHaveLength(1);
  });

  it("PR opened: hygiene invoked async, job + orchestrator queued, no intake event from ingest", async () => {
    const w = world();
    const r = await w.h(event("pull_request", pr("opened"), "d-open-1"));
    expect(r.statusCode).toBe(202);
    expect(w.invoker.calls).toEqual([{ name: env.HYGIENE_FUNCTION_NAME, payload: expect.objectContaining({ kind: "pull_request.opened", delivery: "d-open-1" }), async: true }]);
    expect(w.queue.json(env.JOB_QUEUE_URL)).toHaveLength(1);
    expect(w.queue.json(env.ORCHESTRATOR_QUEUE_URL)).toHaveLength(1);
    expect(w.received).toEqual([]);
  });

  it("merged PR reaches the API as pr.merged", async () => {
    const w = world();
    await w.h(event("pull_request", pr("closed", { merged: true }), "d-close-1"));
    expect(w.received[0]!.body).toMatchObject({ type: "pr.merged", pr: 12 });
  });

  it("deduplicates redeliveries and rejects a bad signature before any write", async () => {
    const w = world();
    const e = event("pull_request", pr("synchronize"), "d-dup");
    expect((await w.h(e)).statusCode).toBe(202);
    expect(JSON.parse((await w.h(e)).body).outcome).toBe("duplicate");
    expect(w.invoker.calls.length).toBe(1);
    const bad = await w.h(event("pull_request", pr("opened"), "d-bad", "wrong-secret"));
    expect(bad.statusCode).toBe(401);
    expect(w.store.objects.has("audit-bucket/audit/d-bad")).toBe(false);
  });

  it("413 before reading secrets for oversized bodies", async () => {
    const w = world();
    const r = await w.h({ headers: {}, body: "x".repeat(1024 * 1024 + 10) });
    expect(r.statusCode).toBe(413);
    expect(w.secrets.calls).toBe(0);
  });

  it("removes the audit marker and returns 502 when fan-out fails, so a redelivery is processed", async () => {
    const down = world(503);
    const e = event("push", { ref: "refs/heads/main", before: "a", after: "b", repository }, "d-retry");
    const r = await down.h(e);
    expect(r.statusCode).toBe(502);
    expect(down.store.objects.has("audit-bucket/audit/d-retry")).toBe(false);
    expect(down.f.requests.length).toBe(3); // idempotent call, two retries
  });

  it("invokes merge-queue on completed checks and site-deployer on a successful site workflow run on main", async () => {
    const w = world();
    await w.h(event("check_suite", { action: "completed", repository, check_suite: { head_sha: "c".repeat(40), status: "completed", conclusion: "success", app: { slug: "github-actions" }, pull_requests: [{ number: 12 }] } }, "d-cs"));
    const run = { id: 99, path: ".github/workflows/site.yml", head_branch: "main", head_sha: "d".repeat(40), event: "push", status: "completed", conclusion: "success" };
    await w.h(event("workflow_run", { action: "completed", repository, workflow_run: run }, "d-wr"));
    await w.h(event("workflow_run", { action: "completed", repository, workflow_run: { ...run, head_branch: "feature" } }, "d-wr2"));
    await w.h(event("workflow_run", { action: "completed", repository, workflow_run: { ...run, conclusion: "failure" } }, "d-wr3"));
    const names = w.invoker.calls.map((c) => c.name);
    expect(names.filter((n) => n === env.MERGE_QUEUE_FUNCTION_NAME)).toHaveLength(1);
    expect(names.filter((n) => n === env.SITE_DEPLOYER_FUNCTION_NAME)).toHaveLength(1);
    const site = w.invoker.calls.find((c) => c.name === env.SITE_DEPLOYER_FUNCTION_NAME)!.payload as { workflow_run: { id: number; head_sha: string } };
    expect(site.workflow_run).toMatchObject({ id: 99, head_sha: "d".repeat(40) });
    const cs = w.invoker.calls.find((c) => c.name === env.MERGE_QUEUE_FUNCTION_NAME)!.payload as { check: { pull_requests: number[] } };
    expect(cs.check.pull_requests).toEqual([12]);
  });

  it("ignores events from repositories outside CONTENT_REPO / PLATFORM_REPO", async () => {
    const w = world();
    await w.h(event("pull_request", { ...pr("opened"), repository: { full_name: "evil/repo", default_branch: "main" } }, "d-foreign"));
    expect(w.invoker.calls).toEqual([]);
    expect(w.queue.json(env.JOB_QUEUE_URL)).toEqual([]);
  });

  it("side routes and API mapping are pure", () => {
    const cfg = { siteWorkflowPath: ".github/workflows/site.yml", platformRepo: REPO };
    expect(sideRoutesFor("pull_request_review", "submitted", {}, cfg)).toEqual(["merge-queue"]);
    expect(sideRoutesFor("discussion", "created", {}, cfg)).toEqual(["orchestrator"]);
    expect(sideRoutesFor("push", null, {}, cfg)).toEqual([]);
    expect(toApiEvent({ kind: "pull_request.opened", delivery: "d", repo: null, sender: { id: null, login: null } })).toBeNull();
  });
});
