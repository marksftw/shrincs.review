// Hardening tests: acceptAnswer & audit query bounds, strict /internal/* JSON object parsing,
// HttpGitHubClient timeouts + ApiError("unavailable") mapping, and graceful SIGTERM shutdown.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { HttpGitHubClient } from "../src/github.ts";
import { ApiError, hmacHex } from "../src/util.ts";
import { makeEnv, REAL_ROOT } from "./helpers.ts";

function signedRaw(hmacKey: string, nowSec: number, raw: string, delivery = "del-1"): Record<string, string> {
  const ts = String(nowSec);
  const sig = `sha256=${hmacHex(hmacKey, `${ts}.${delivery}.${raw}`)}`;
  return {
    "x-shrincs-timestamp": ts,
    "x-shrincs-delivery": delivery,
    "x-shrincs-signature-256": sig,
    "content-type": "application/json",
  };
}

async function freePort(): Promise<number> {
  return new Promise((res, rej) => {
    const s = createServer();
    s.listen(0, "127.0.0.1", () => {
      const addr = s.address();
      if (!addr || typeof addr === "string") {
        s.close();
        rej(new Error("no port"));
        return;
      }
      const p = addr.port;
      s.close(() => res(p));
    });
    s.on("error", rej);
  });
}

describe("input validation hardening", () => {
  it("accept-answer rejects non-integer, non-decimal, < 1, or unsafe-integer discussion numbers with 400", async () => {
    const env = makeEnv();
    const ex = await env.signIn(2, "expert");
    for (const bad of ["abc", "0", "-5", "1.5", "0x10", "1e2", "9007199254740993"]) {
      const r = await env.req("POST", `/api/v1/questions/${bad}/accept-answer`, { token: ex, body: { comment_id: "DC_1" } });
      expect(r.status, bad).toBe(400);
      expect(await r.json()).toMatchObject({ error: "invalid-input", reason: "discussion" });
    }
    const count = (env.ctx.db.prepare("SELECT COUNT(*) AS n FROM bot_requests").get() as { n: number }).n;
    expect(count).toBe(0);
  });

  it("/api/v1/audit clamps negative, zero, NaN, and >500 limit and after safely", async () => {
    const env = makeEnv();
    // Seed a few audit rows.
    const t = await env.signIn(501, "auditor");
    await env.req("PUT", "/api/v1/me/profile", { token: t, body: { capability: { tracks: ["cryptography"], tools: [] } } });
    // Negative/zero limit falls back to 100 (instead of passing negative limit to listAudit, which returned 1 row with next_after: null).
    const rNeg = await env.req("GET", "/api/v1/audit?limit=-1&after=-50");
    expect(rNeg.status).toBe(200);
    const jNeg = (await rNeg.json()) as { entries: { seq: number }[]; next_after: number | null };
    expect(jNeg.entries.length).toBeGreaterThan(1);
    expect(jNeg.entries.length).toBeLessThanOrEqual(100);
    // Limit=0 also falls back to 100, and limit=999 caps at 500.
    const rZero = await env.req("GET", "/api/v1/audit?limit=0");
    expect(rZero.status).toBe(200);
    expect(((await rZero.json()) as { entries: unknown[] }).entries.length).toBe(jNeg.entries.length);
    const rBig = await env.req("GET", "/api/v1/audit?limit=999");
    expect(rBig.status).toBe(200);
    expect(((await rBig.json()) as { entries: unknown[] }).entries.length).toBe(jNeg.entries.length);
    // Limit=1 respects the positive bound and sets next_after.
    const rOne = await env.req("GET", "/api/v1/audit?limit=1&after=0");
    expect(rOne.status).toBe(200);
    const jOne = (await rOne.json()) as { entries: { seq: number }[]; next_after: number | null };
    expect(jOne.entries).toHaveLength(1);
    expect(jOne.next_after).toBe(jOne.entries[0]?.seq);
  });

  it("/internal/* routes return 400 on malformed JSON, primitives, and arrays without burning delivery IDs", async () => {
    const env = makeEnv();
    const nowSec = Math.floor(env.clock.now().getTime() / 1000);
    const paths = [
      "/internal/events",
      "/internal/quotas/consume",
      "/internal/approvals/involvement",
      "/internal/orchestrator/credential",
    ];
    let n = 0;
    for (const p of paths) {
      for (const raw of ["{not-json", "\"string\"", "123", "null", "[]"]) {
        n++;
        const r = await env.app.request(p, {
          method: "POST",
          headers: signedRaw(env.hmacKey, nowSec, raw, `bad-${n}`),
          body: raw,
        });
        expect(r.status, `${p} ${raw}`).toBe(400);
        expect(await r.json()).toMatchObject({ error: "invalid-input", reason: "body must be a JSON object" });
      }
    }
    // Malformed JSON must not consume the delivery ID: retrying with the same delivery ID and valid JSON succeeds.
    const badRaw = "{not-json";
    const rBad = await env.app.request("/internal/orchestrator/credential", {
      method: "POST",
      headers: signedRaw(env.hmacKey, nowSec, badRaw, "reuse-del-1"),
      body: badRaw,
    });
    expect(rBad.status).toBe(400);
    const goodRaw = JSON.stringify({ run_id: "run-reuse-1" });
    const rGood = await env.app.request("/internal/orchestrator/credential", {
      method: "POST",
      headers: signedRaw(env.hmacKey, nowSec, goodRaw, "reuse-del-1"),
      body: goodRaw,
    });
    expect(rGood.status).toBe(200);

    // Empty body parses as {} and hits normal field validation (400), not 500.
    const rEmpty = await env.app.request("/internal/quotas/consume", {
      method: "POST",
      headers: signedRaw(env.hmacKey, nowSec, "", "empty-del-1"),
      body: "",
    });
    expect(rEmpty.status).toBe(400);
  });
});

describe("HttpGitHubClient hardening", () => {
  it("passes AbortSignal.timeout and maps timeout, body timeout, network, HTTP 5xx, non-object JSON, and GraphQL errors", async () => {
    let sawSignal = false;
    const timeoutFetch = (async (_url: unknown, init?: RequestInit) => {
      sawSignal = init?.signal instanceof AbortSignal;
      const err = new Error("timed out");
      err.name = "TimeoutError";
      throw err;
    }) as typeof fetch;

    const cTimeout = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { timeoutMs: 50, fetch: timeoutFetch });
    await expect(cTimeout.startDeviceFlow()).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.httpStatus === 503 && e.reason === "github-device-start-timeout");
    expect(sawSignal).toBe(true);

    const bodyTimeoutFetch = (async () => ({
      ok: true,
      status: 200,
      json: async () => {
        const err = new Error("body timed out");
        err.name = "TimeoutError";
        throw err;
      },
    }) as unknown as Response) as typeof fetch;
    const cBodyTimeout = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: bodyTimeoutFetch });
    await expect(cBodyTimeout.startDeviceFlow()).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-device-start-timeout");

    const netFetch = (async () => { throw new TypeError("fetch failed"); }) as typeof fetch;
    const cNet = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: netFetch });
    await expect(cNet.pollDeviceFlow("dc_1")).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-device-poll-network");

    const http502 = (async () => new Response("bad gateway", { status: 502 })) as typeof fetch;
    const c502 = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: http502 });
    await expect(c502.exchangeWebCode("code")).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-oauth-exchange-502");

    const badJson = (async () => new Response("not-json", { status: 200 })) as typeof fetch;
    const cBad = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: badJson });
    await expect(cBad.startDeviceFlow()).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-device-start-invalid-json");

    const nullJson = (async () => new Response("null", { status: 200 })) as typeof fetch;
    const cNull = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: nullJson });
    await expect(cNull.startDeviceFlow()).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-device-start-invalid-json");

    const gqlErrors = (async () => new Response(JSON.stringify({ errors: [{ type: "INTERNAL", message: "boom" }], data: { u: null } }), { status: 200 })) as typeof fetch;
    const cGqlErr = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: gqlErrors });
    await expect(cGqlErr.fetchViewer("t", new Date(), new Date())).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-graphql-errors");

    const gqlNotFound = (async () => new Response(JSON.stringify({ errors: [{ type: "NOT_FOUND", message: "Could not resolve to a User" }], data: { u: null } }), { status: 200 })) as typeof fetch;
    const cNotFound = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: gqlNotFound });
    await expect(cNotFound.fetchUser("ghost", new Date(), new Date())).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "invalid-input" && e.httpStatus === 400 && e.reason === "login-not-found");

    const emptyGql = (async () => new Response(JSON.stringify({ data: { u: null } }), { status: 200 })) as typeof fetch;
    const cEmpty = new HttpGitHubClient("id", "sec", "https://example.test/cb", "tok", { fetch: emptyGql });
    await expect(cEmpty.fetchViewer("t", new Date(), new Date())).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-graphql-empty");

    const cNoApp = new HttpGitHubClient("id", "sec", "https://example.test/cb", null, { fetch: emptyGql });
    await expect(cNoApp.fetchUser("alice", new Date(), new Date())).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.reason === "github-app-credential-unconfigured");
  });

  it("fetchUser takes its read credential from a token function (broker path) and maps a broker failure to unavailable", async () => {
    const auths: string[] = [];
    const okGql = (async (_url: unknown, init?: RequestInit) => {
      auths.push(String((init?.headers as Record<string, string>).Authorization));
      const weeks = [{ contributionDays: [{ date: "2026-11-03", contributionCount: 4 }, { date: "2026-12-01", contributionCount: 2 }] }];
      return Response.json({ data: { u: { databaseId: 77, login: "alice", createdAt: "2020-01-01T00:00:00Z", contributionsCollection: { contributionCalendar: { weeks } } } } });
    }) as typeof fetch;
    const cBroker = new HttpGitHubClient("id", "sec", "https://example.test/cb", async () => "ghs_minted", { fetch: okGql });
    const v = await cBroker.fetchUser("alice", new Date("2025-12-12T00:00:00Z"), new Date("2026-12-12T00:00:00Z"));
    expect(v).toEqual({ databaseId: 77, login: "alice", createdAt: "2020-01-01T00:00:00Z", contributionsByMonth: { "2026-11": 4, "2026-12": 2 } });
    expect(auths).toEqual(["bearer ghs_minted"]);

    const cDown = new HttpGitHubClient("id", "sec", "https://example.test/cb", async () => { throw new Error("AccessDeniedException"); }, { fetch: okGql });
    await expect(cDown.fetchUser("alice", new Date(), new Date())).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.category === "unavailable" && e.httpStatus === 503 && e.reason === "github-app-credential-unavailable");
    const cBlank = new HttpGitHubClient("id", "sec", "https://example.test/cb", async () => "", { fetch: okGql });
    await expect(cBlank.fetchUser("alice", new Date(), new Date())).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.reason === "github-app-credential-unavailable");
    expect(auths.length).toBe(1);
  });
});

describe("server graceful shutdown", () => {
  it("exits 0 cleanly on SIGTERM after serving /healthz", async () => {
    const tmp = mkdtempSync(join(tmpdir(), "shrincs-api-sigterm-"));
    const port = await freePort();
    const serverTs = resolve(import.meta.dirname, "..", "src", "server.ts");
    const proc = spawn("bun", [serverTs], {
      env: {
        PATH: process.env.PATH ?? "",
        HOME: tmp,
        API_PORT: String(port),
        HOST: "127.0.0.1",
        CONTENT_ROOT: REAL_ROOT,
        CONTENT_SYNC: "0",
        DB_PATH: join(tmp, "api.sqlite"),
        GITHUB_CLIENT_ID: "x",
        GITHUB_CLIENT_SECRET: "x",
        INTERNAL_HMAC_KEY: "k",
        ADDRESS_HASH_KEY: "a",
        BOT_REQUEST_KEY: "b",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    proc.stderr.on("data", (d: Buffer) => { stderr += d.toString(); });
    try {
      let res: Response | null = null;
      for (let i = 0; i < 100 && !res; i++) {
        try {
          res = await fetch(`http://127.0.0.1:${port}/healthz`);
        } catch {
          await new Promise((r) => setTimeout(r, 50));
        }
      }
      expect(res?.status, stderr).toBe(200);
      const exitCode = new Promise<number | null>((resExit) => proc.once("exit", (code) => resExit(code)));
      proc.kill("SIGTERM");
      expect(await exitCode).toBe(0);
    } finally {
      if (proc.exitCode === null) proc.kill("SIGKILL");
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 30_000);
});
