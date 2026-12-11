// Post-merge trailer audit of `main` (REQ-541, ADR 5093): every non-merge commit in a range carries `Agent:`, `Task:`
// and `Signed-off-by:`, accepting the split squash shape GitHub writes on `main`. PR commits are gated separately and
// strictly by shrincs-gate (`checkCommits`); this is only for commits already on `main`.
//
//   bun scripts/audit-main-trailers.ts [<rev-range>] [--json]
//   bun scripts/audit-main-trailers.ts 367cb3c..origin/main      # default range: origin/main -20 commits
//
// Exit 0 when every commit passes, 1 when any fails, 2 on usage or git errors.
import { spawnSync } from "node:child_process";
import { checkMainCommits } from "../checker/src/pr.ts";

export interface AuditRow {
  sha: string;
  subject: string;
  ok: boolean;
  rules: string[];
}

/** Parse `git log -z --format=%H%x1f%B` output into commits. */
export function parseGitLog(out: string): { sha: string; message: string }[] {
  return out
    .split("\0")
    .map((r) => r.replace(/^\n+/, ""))
    .filter((r) => r.includes("\x1f"))
    .map((r) => {
      const [sha, ...rest] = r.split("\x1f");
      return { sha: (sha ?? "").trim(), message: rest.join("\x1f") };
    });
}

export function audit(commits: { sha: string; message: string }[]): AuditRow[] {
  return commits.map((c) => {
    const issues = checkMainCommits([c]);
    return { sha: c.sha, subject: c.message.split("\n")[0] ?? "", ok: issues.length === 0, rules: issues.map((i) => i.rule) };
  });
}

function main(argv: string[]): number {
  const json = argv.includes("--json");
  const pos = argv.filter((a) => !a.startsWith("--"));
  if (pos.length > 1 || argv.some((a) => a.startsWith("--") && a !== "--json")) {
    console.error("usage: bun scripts/audit-main-trailers.ts [<rev-range>] [--json]");
    return 2;
  }
  const range = pos.length ? [pos[0]!] : ["-20", "origin/main"];
  const r = spawnSync("git", ["log", "--no-merges", "-z", "--format=%H%x1f%B", ...range, "--"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(r.stderr.trim() || "git log failed");
    return 2;
  }
  const rows = audit(parseGitLog(r.stdout));
  if (json) console.log(JSON.stringify(rows, null, 2));
  else for (const x of rows) console.log(`${x.ok ? "ok  " : "FAIL"} ${x.sha.slice(0, 12)} ${x.subject}${x.ok ? "" : `  [${x.rules.join(", ")}]`}`);
  const bad = rows.filter((x) => !x.ok).length;
  if (!json) console.log(`${bad ? "FAIL" : "ok"}: ${rows.length} commit(s), ${bad} without the trailers`);
  return bad ? 1 : 0;
}

if (import.meta.main) process.exit(main(process.argv.slice(2)));
