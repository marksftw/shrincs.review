// scripts/maintainer/enqueue-pr.sh with a stub `gh` on PATH (no GitHub). Same pattern as infra/tests/phase4.test.ts:
// stub commands + `bash -n`, no shellcheck/bats. The stub serves fixture JSON and logs every call.
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const SCRIPT = resolve(import.meta.dirname, "..", "maintainer", "enqueue-pr.sh");
const HEAD = "a".repeat(40);
const OLD = "b".repeat(40);
const roots: string[] = [];
afterAll(() => {
  for (const d of roots) rmSync(d, { recursive: true, force: true });
});

const GH_STUB = `#!/usr/bin/env bash
# Stub gh: logs argv (one call per line, args separated by \\x1f) and answers from $FIX/*.json.
printf '%s\\x1f' "$@" >> "$FIX/calls.log"; echo >> "$FIX/calls.log"
case "$1 $2" in
  "pr view") cat "$FIX/pr.json" ;;
  "api graphql") [ -f "$FIX/graphql-fail" ] && { echo "GraphQL: not allowed" >&2; exit 1; }; cat "$FIX/graphql.json" ;;
  "api repos/"*"/check-runs"*) cat "$FIX/runs.json" ;;
  "api repos/"*)
    # gh api repos/<repo> --jq .default_branch
    echo main ;;
  *) echo "stub gh: unexpected $*" >&2; exit 9 ;;
esac
`;

interface Fixture {
  pr?: Record<string, unknown>;
  runs?: unknown[];
  graphqlFail?: boolean;
}

function prJson(over: Record<string, unknown> = {}) {
  return {
    id: "PR_kwDOtest12", number: 51, state: "OPEN", isDraft: false, baseRefName: "main", headRefOid: HEAD, author: { login: "alice" },
    reviewDecision: "APPROVED",
    latestReviews: [{ author: { login: "maint" }, state: "APPROVED", commit: { oid: HEAD } }],
    ...over,
  };
}
const gateRun = (over: Record<string, unknown> = {}) => ({ name: "shrincs-gate", head_sha: HEAD, status: "completed", conclusion: "success", started_at: "2026-12-10T10:00:00Z", app: { slug: "shrincs-review-bot" }, ...over });

function sandbox(f: Fixture = {}) {
  const base = mkdtempSync(join(tmpdir(), "enqueue-pr-"));
  roots.push(base);
  const bin = join(base, "bin");
  const fix = join(base, "fix");
  mkdirSync(bin);
  mkdirSync(fix);
  writeFileSync(join(bin, "gh"), GH_STUB);
  chmodSync(join(bin, "gh"), 0o755);
  writeFileSync(join(fix, "pr.json"), JSON.stringify(prJson(f.pr)));
  writeFileSync(join(fix, "runs.json"), JSON.stringify({ total_count: 1, check_runs: f.runs ?? [gateRun()] }));
  writeFileSync(join(fix, "graphql.json"), JSON.stringify({ data: { enqueuePullRequest: { mergeQueueEntry: { position: 2, state: "QUEUED" } } } }));
  if (f.graphqlFail) writeFileSync(join(fix, "graphql-fail"), "");
  const run = (args: string[]) => {
    const r = spawnSync("bash", [SCRIPT, ...args], { env: { PATH: `${bin}:${process.env.PATH ?? ""}`, FIX: fix, HOME: base }, encoding: "utf8", timeout: 30_000 });
    const log = existsSync(join(fix, "calls.log")) ? readFileSync(join(fix, "calls.log"), "utf8") : "";
    const calls = log.split("\n").filter(Boolean).map((l) => l.split("\x1f").filter((x) => x !== ""));
    return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "", calls };
  };
  return { run };
}

const graphqlCalls = (calls: string[][]) => calls.filter((c) => c[0] === "api" && c[1] === "graphql");

describe("scripts/maintainer/enqueue-pr.sh", () => {
  it("bash -n", () => {
    const r = spawnSync("bash", ["-n", SCRIPT], { encoding: "utf8" });
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
  });

  it("approved + gate green + head matches: runs enqueuePullRequest pinned to the head oid", () => {
    const s = sandbox();
    const r = s.run(["51", "--repo", "shrincsnet/shrincs.review", "--sha", HEAD]);
    expect(r.code, r.err).toBe(0);
    expect(r.out).toMatch(/approved by maint, shrincs-gate success/);
    expect(r.out).toMatch(/enqueued: PR #51 at merge queue position 2 \(QUEUED\)/);
    expect(r.calls[0]!.slice(0, 5)).toEqual(["pr", "view", "51", "--repo", "shrincsnet/shrincs.review"]);
    expect(r.calls.some((c) => c[1] === `repos/shrincsnet/shrincs.review/commits/${HEAD}/check-runs?check_name=shrincs-gate&per_page=100`)).toBe(true);
    const g = graphqlCalls(r.calls);
    expect(g).toHaveLength(1);
    expect(g[0]!.find((a) => a.startsWith("query="))).toMatch(/enqueuePullRequest\(input: \{pullRequestId: \$id, expectedHeadOid: \$oid\}\)/);
    expect(g[0]).toContain("id=PR_kwDOtest12");
    expect(g[0]).toContain(`oid=${HEAD}`);
  });

  it("--dry-run checks everything but never calls the mutation", () => {
    const r = sandbox().run(["51", "--dry-run"]);
    expect(r.code, r.err).toBe(0);
    expect(r.out).toMatch(/dry run: would run gh api graphql enqueuePullRequest\(pullRequestId: PR_kwDOtest12, expectedHeadOid: a{40}\)/);
    expect(graphqlCalls(r.calls)).toEqual([]);
  });

  const refusals: [string, Fixture, string[], RegExp][] = [
    ["not approved", { pr: { reviewDecision: "REVIEW_REQUIRED", latestReviews: [] } }, [], /review decision is REVIEW_REQUIRED/],
    ["changes requested", { pr: { reviewDecision: "CHANGES_REQUESTED" } }, [], /CHANGES_REQUESTED/],
    ["approval of an older commit", { pr: { latestReviews: [{ author: { login: "maint" }, state: "APPROVED", commit: { oid: OLD } }] } }, [], /no approval of head a{40}/],
    ["self-approval only", { pr: { latestReviews: [{ author: { login: "alice" }, state: "APPROVED", commit: { oid: HEAD } }] } }, [], /other than alice/],
    ["gate failed", { runs: [gateRun({ conclusion: "failure" })] }, [], /completed\/failure/],
    ["gate still running", { runs: [gateRun({ status: "in_progress", conclusion: null })] }, [], /in_progress\/null/],
    ["gate missing", { runs: [] }, [], /is missing/],
    ["gate from another app", { runs: [gateRun({ app: { slug: "github-actions" } })] }, [], /is missing/],
    ["newest gate run failed", { runs: [gateRun(), gateRun({ conclusion: "failure", started_at: "2026-12-10T11:00:00Z" })] }, [], /completed\/failure/],
    ["head moved since review", {}, ["--sha", OLD], /head moved/],
    ["closed", { pr: { state: "CLOSED" } }, [], /is CLOSED, not OPEN/],
    ["draft", { pr: { isDraft: true } }, [], /is a draft/],
    ["wrong base", { pr: { baseRefName: "build/2026-12-10" } }, [], /not main/],
  ];
  for (const [name, fix, extra, msg] of refusals) {
    it(`refuses: ${name} (no mutation)`, () => {
      const r = sandbox(fix).run(["51", ...extra]);
      expect(r.code).toBe(1);
      expect(r.err).toMatch(msg);
      expect(graphqlCalls(r.calls)).toEqual([]);
    });
  }

  it("rejects bad arguments before calling gh, and reports a failed mutation", () => {
    for (const args of [[], ["abc"], ["51", "52"], ["51", "--bogus"], ["51", "--repo"]]) {
      const r = sandbox().run(args);
      expect(r.code, args.join(" ")).toBe(2);
      expect(r.calls).toEqual([]);
    }
    expect(sandbox().run(["51", "--repo", "not a repo"]).code).toBe(1);
    for (const repo of ["bitcoin/bips", "SHRINCS/shrincs-bip", "alice/shrincs.review"]) {
      const o = sandbox().run(["51", "--repo", repo]); // protocol F4, ADR 0018
      expect(o.code).toBe(1);
      expect(o.err).toMatch(/outside the shrincsnet organisation/);
      expect(o.calls).toEqual([]);
    }
    expect(sandbox().run(["51", "--repo", "ShrincsNet/shrincs.review", "--sha", "0".repeat(40)]).err).not.toMatch(/outside the shrincsnet/);
    expect(sandbox().run(["51", "--sha", "abc"]).code).toBe(1);
    const f = sandbox({ graphqlFail: true }).run(["51"]);
    expect(f.code).toBe(1);
    expect(f.err).toMatch(/enqueuePullRequest failed/);
  });
});
