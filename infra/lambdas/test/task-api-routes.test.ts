// Contract test: TaskApiClient.approverInvolvement / reassignableLeases against the real Task API app (in-process).
import { describe, expect, it } from "vitest";
import { AGENT, makeEnv, type TestEnv } from "../../../api/test/helpers.ts";
import { TaskApiClient } from "../lib/task-api.ts";

function clientFor(env: TestEnv): TaskApiClient {
  return new TaskApiClient({
    base: "https://api.shrincs.test",
    secret: async () => env.hmacKey,
    now: () => env.clock.now(),
    sleep: async () => {},
    fetch: async (url, init) => {
      const u = new URL(url);
      return env.app.request(`${u.pathname}${u.search}`, init);
    },
  });
}

async function leaseFor(env: TestEnv, id: number, login: string): Promise<{ token: string; lease: string }> {
  const token = await env.signIn(id, login);
  await env.req("PUT", "/api/v1/me/profile", { token, body: { employers: [], funders: [], capability: { tracks: ["cryptography"], tools: [] } } });
  const r = (await (await env.req("POST", "/api/v1/leases/claim", { token, body: { agent: AGENT, task: "unsolicited-finding" } })).json()) as { lease: { id: string } };
  return { token, lease: r.lease.id };
}

describe("TaskApiClient against the Task API", () => {
  it("approverInvolvement returns tier and involvement", async () => {
    const env = makeEnv();
    const a = await leaseFor(env, 901, "auth");
    await env.signIn(902, "other");
    await env.internal("/internal/events", { type: "pr.opened", pr: 5, author: 901, lease: a.lease });
    const r = await clientFor(env).approverInvolvement({ pr: 5, author: 901, approvers: [901, 902] });
    expect(r.approvers.map((x) => [x.user_id, x.involved])).toEqual([[901, true], [902, false]]);
  });

  it("allReassignableLeases walks every page", async () => {
    const env = makeEnv();
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) {
      const l = await leaseFor(env, 910 + i, `p${i}`);
      await env.req("POST", `/api/v1/leases/${l.lease}/release`, { token: l.token, body: { reason: "other" } });
      ids.push(l.lease);
    }
    const api = clientFor(env);
    const first = await api.reassignableLeases({ limit: 2 });
    expect(first.next_after).toBe(ids[1]);
    expect((await api.allReassignableLeases({ limit: 1 })).map((l) => l.id)).toEqual(ids);
  });
});
