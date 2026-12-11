// broker-reporter IssueFiler (session 18): stub broker + stub GitHub; manual fallback when the broker fails.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { BUG_COMPONENTS } from "../src/bugreport.ts";
import { BrokerIssueFiler, issueFilerEnabled, type Invoker } from "../src/issuefiler.ts";
import { makeEnv } from "./helpers.ts";

const BUG = { title: "Merge queue stalls on a green record PR", component: "merge-queue", severity: "major", steps: "1. open PR", expected: "merged", actual: "stuck" };
const REPO = "shrincsnet/shrincs.review";

function stubs(opts: { permissions?: Record<string, string>; brokerFails?: boolean; open?: unknown[]; githubStatus?: number } = {}) {
  const invocations: { fn: string; payload: unknown }[] = [];
  const calls: { method: string; url: string; auth: string; body: unknown }[] = [];
  const invoker: Invoker = {
    async invoke(fn, payload) {
      invocations.push({ fn, payload });
      if (opts.brokerFails) throw new Error("AccessDeniedException");
      return { token: "ghs_stubtoken", expires_at: new Date(Date.now() + 3600_000).toISOString(), permissions: opts.permissions ?? { issues: "write" } };
    },
  };
  const fetchStub = (async (url: string, init: RequestInit) => {
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method: init.method ?? "GET", url, auth: String((init.headers as Record<string, string>).Authorization), body });
    if (opts.githubStatus) return new Response("{}", { status: opts.githubStatus });
    if (init.method === "GET") return Response.json(opts.open ?? []);
    if (url.endsWith("/comments")) return Response.json({ html_url: `https://github.com/${REPO}/issues/7#issuecomment-1` });
    return Response.json({ number: 42, html_url: `https://github.com/${REPO}/issues/42` });
  }) as unknown as typeof fetch;
  const filer = new BrokerIssueFiler(invoker, "shrincs-broker-reporter", REPO, { fetch: fetchStub });
  return { filer, invocations, calls };
}

async function post(filer: BrokerIssueFiler) {
  const env = makeEnv();
  env.ctx.issueFiler = filer;
  const token = await env.signIn(601, "reporter2");
  return (await (await env.req("POST", "/api/v1/reports/bug", { token, body: BUG })).json()) as Record<string, unknown>;
}

describe("BrokerIssueFiler", () => {
  it("files through the broker token: no scope sent, duplicate search then create with the labels", async () => {
    const { filer, invocations, calls } = stubs();
    const j = await post(filer);
    expect(j.filed).toBe(true);
    expect(j.issue_url).toBe(`https://github.com/${REPO}/issues/42`);
    expect(invocations).toEqual([{ fn: "shrincs-broker-reporter", payload: { action: "token" } }]); // cached across calls
    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      `GET https://api.github.com/repos/${REPO}/issues?state=open&labels=bug&per_page=100`,
      `POST https://api.github.com/repos/${REPO}/issues`,
    ]);
    expect(calls.every((c) => c.auth === "Bearer ghs_stubtoken")).toBe(true);
    expect((calls[1]!.body as { labels: string[] }).labels).toEqual(["bug", "reported-via-api", "component:merge-queue"]);
  });
  it("+1s an open duplicate (pull requests ignored) through the same token", async () => {
    const dup = { number: 7, html_url: `https://github.com/${REPO}/issues/7`, title: "Bug: merge-queue: Merge queue stalls on a green record PR", labels: [{ name: "bug" }, { name: "component:merge-queue" }] };
    const pr = { ...dup, number: 8, pull_request: {} };
    const { filer, calls } = stubs({ open: [pr, dup] });
    const j = await post(filer);
    expect(j.duplicate_of).toBe(dup.html_url);
    expect(calls.at(-1)!.url).toBe(`https://api.github.com/repos/${REPO}/issues/7/comments`);
  });
  it("falls back to manual filing when the broker refuses or is unreachable", async () => {
    const { filer, calls } = stubs({ brokerFails: true });
    const j = await post(filer);
    expect(j.filed).toBe(false);
    expect(j.reason).toBe("issue-filer-unavailable");
    expect(String(j.gh_command)).toMatch(/^gh issue create --repo shrincsnet\/shrincs\.review /);
    expect(calls.length).toBe(0);
  });
  it("falls back when GitHub refuses, and when the token lacks issues: write", async () => {
    expect((await post(stubs({ githubStatus: 403 }).filer)).reason).toBe("issue-filer-unavailable");
    const lacking = stubs({ permissions: { issues: "read" } });
    expect((await post(lacking.filer)).reason).toBe("github-app-lacks-issues-write");
    expect(lacking.calls.length).toBe(0);
  });
  it("is on by default when the broker is named, off with ISSUE_FILER=0 or without a broker", () => {
    expect(issueFilerEnabled({ BROKER_REPORTER_FUNCTION_NAME: "p-broker-reporter" })).toBe("p-broker-reporter");
    expect(issueFilerEnabled({ BROKER_REPORTER_FUNCTION_NAME: "p-broker-reporter", ISSUE_FILER: "0" })).toBeNull();
    expect(issueFilerEnabled({})).toBeNull();
  });
});

describe("bug-report labels are in policy/labels.yaml", () => {
  it("bug, reported-via-api and every component:<c>", () => {
    const p = parse(readFileSync(join(__dirname, "..", "..", "policy", "labels.yaml"), "utf8")) as { namespaces: Record<string, { labels: string[] }>; plain: Record<string, unknown> };
    expect(Object.keys(p.plain)).toEqual(expect.arrayContaining(["bug", "reported-via-api"]));
    expect(p.namespaces.component!.labels.sort()).toEqual([...BUG_COMPONENTS].sort());
  });
});
