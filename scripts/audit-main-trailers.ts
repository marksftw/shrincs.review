// Post-merge trailer audit of `main` (REQ-541, ADR 5093): every non-merge commit in a range carries `Agent:`, `Task:`
// and `Signed-off-by:`, accepting the split squash shape GitHub writes on `main`. PR commits are gated separately and
// strictly by shrincs-gate (`checkCommits`); this is only for commits already on `main`.
//
//   bun scripts/audit-main-trailers.ts [<rev-range>] [--json]
//   bun scripts/audit-main-trailers.ts 367cb3c..origin/main      # default range: origin/main -20 commits
//
// Commits listed in scripts/audit-main-trailers.exempt.json are reported as "exempt" and do not fail the audit: they
// are admin-bypass merges that reached `main` without the trailers and were accepted by the owner afterwards (history
// on `main` is never rewritten). Each entry gives the full commit hash, the pull request, the reason, who accepted it
// and when.
//
// Exit 0 when every commit passes or is exempt, 1 when any fails, 2 on usage or git errors.
import { spawnSync } from "node:child_process";
import exemptions from "./audit-main-trailers.exempt.json" with { type: "json" };
import { checkMainCommits } from "../checker/src/pr.ts";

export interface AuditRow {
  sha: string;
  subject: string;
  ok: boolean;
  rules: string[];
  /** Set when the commit fails the rules but is listed in the exemption file; `ok` is then true. */
  exempt?: string;
}

export interface Exemption {
  sha: string;
  pr: number;
  reason: string;
  accepted_by: string;
  accepted_at: string;
}

export const EXEMPTIONS: readonly Exemption[] = exemptions;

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

export function audit(commits: { sha: string; message: string }[], exempt: readonly Exemption[] = EXEMPTIONS): AuditRow[] {
  return commits.map((c) => {
    const issues = checkMainCommits([c]);
    const row: AuditRow = { sha: c.sha, subject: c.message.split("\n")[0] ?? "", ok: issues.length === 0, rules: issues.map((i) => i.rule) };
    // Only a full 40-character hash matches, and only a commit that actually fails needs its exemption.
    const e = row.ok ? undefined : exempt.find((x) => x.sha === c.sha);
    return e ? { ...row, ok: true, exempt: `#${e.pr}: ${e.reason}` } : row;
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
  else for (const x of rows) console.log(`${x.exempt ? "exmt" : x.ok ? "ok  " : "FAIL"} ${x.sha.slice(0, 12)} ${x.subject}${x.ok ? "" : `  [${x.rules.join(", ")}]`}`);
  const bad = rows.filter((x) => !x.ok).length;
  const exempted = rows.filter((x) => x.exempt).length;
  if (!json) console.log(`${bad ? "FAIL" : "ok"}: ${rows.length} commit(s), ${bad} without the trailers${exempted ? `, ${exempted} exempt` : ""}`);
  return bad ? 1 : 0;
}

if (import.meta.main) process.exit(main(process.argv.slice(2)));
