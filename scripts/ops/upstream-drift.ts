// Operator-run upstream drift check (02 §7.2, §7.3; protocol F4). Read-only.
//
// Compares every pin of the current baseline (`baseline/CURRENT`) with its repository's branch head and, where the pin
// names one, with the head of an upstream pull request. Writes `ops/drift/<date>.md` and `.json` and opens nothing.
// It is run by the operator from the admin side with a read-only GitHub token, never by agents, and it never posts,
// comments, labels or opens anything anywhere: every GitHub call goes through `assertReadOnly` (GET `gh api` only).
//
// Usage: bun scripts/ops/upstream-drift.ts [--root <repo>] [--out <dir>] [--date YYYY-MM-DD]
// Exit: 0 no drift, 2 drift found, 1 error.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseFrontMatter } from "../../checker/src/frontmatter.ts";

/** Runs `gh` with the given argv and returns stdout. Injected so tests can stub GitHub. */
export type GhRunner = (args: string[]) => string;

export class ReadOnlyViolation extends Error {}

const WRITE_FLAGS = new Set(["-f", "-F", "--field", "--raw-field", "--input"]);

/** Refuses anything but `gh api <path>` with method GET (protocol F4: the platform writes nothing outside). */
export function assertReadOnly(args: string[]): void {
  if (args[0] !== "api") throw new ReadOnlyViolation(`only "gh api" is allowed, got "gh ${args[0] ?? ""}"`);
  for (let i = 1; i < args.length; i++) {
    const a = args[i] as string;
    if (WRITE_FLAGS.has(a) || /^(-f|-F|--field=|--raw-field=|--input=)/.test(a)) throw new ReadOnlyViolation(`write flag ${a} refused`);
    if (a === "-X" || a === "--method") {
      if ((args[i + 1] ?? "").toUpperCase() !== "GET") throw new ReadOnlyViolation(`method ${args[i + 1] ?? ""} refused (GET only)`);
      i++;
    } else if (/^(-X|--method=)/.test(a)) {
      if (a.replace(/^(-X|--method=)/, "").toUpperCase() !== "GET") throw new ReadOnlyViolation(`method ${a} refused (GET only)`);
    }
  }
  if (args[1] === undefined || args[1] === "graphql") throw new ReadOnlyViolation("a REST path is required (graphql refused)");
}

/** The real runner: `gh` on PATH, guarded. */
export const realGh: GhRunner = (args) => {
  assertReadOnly(args);
  const r = spawnSync("gh", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`gh ${args.join(" ")} failed (${r.status}): ${(r.stderr ?? "").trim()}`);
  return r.stdout;
};

export interface Pin {
  id: string;
  repo: string;
  commit: string;
  object_format?: string;
  paths: Record<string, string>;
  branch?: string;
  upstream_pr?: string;
}

/** Normative files whose change makes a re-pin candidate (02 §7.3). Matched against the repository path. */
const NORMATIVE = [/^SHRINCS\.md$/, /^impl\/shrincs\.py$/, /^docs\/state\.md$/, /^vectors\/[^/]+\.fp$/, /\.mediawiki$/, /^bip-[^/]+\.md$/, /^bip-[^/]+\/(impl|docs)\//];
const FINGERPRINT = /\.fp$/;

export interface PrState {
  ref: string;
  head: string;
  state: string;
  merged: boolean;
  head_moved: boolean;
}

export interface PinDrift {
  pin: string;
  repo: string;
  branch: string;
  pinned: string;
  head: string;
  status: string; // identical | ahead | behind | diverged | error
  ahead_by: number;
  behind_by: number;
  files_touched: number;
  files_truncated: boolean;
  normative_changed: string[];
  pinned_paths_changed: string[];
  fingerprint_changed: boolean;
  pr?: PrState;
  drift: boolean;
  immediate: boolean; // 02 §7.3 immediate trigger: PR head moved, fingerprint change, PR merged
  error?: string;
}

export interface DriftReport {
  baseline: string;
  date: string;
  pins: PinDrift[];
  drift: number;
  immediate: number;
}

export function loadPins(root: string): { baseline: string; pins: Pin[] } {
  const baseline = readFileSync(join(root, "baseline", "CURRENT"), "utf8").trim();
  if (!/^R\d+$/.test(baseline)) throw new Error(`baseline/CURRENT: "${baseline}" is not a baseline ID`);
  const dir = join(root, "baseline", baseline);
  const pins: Pin[] = [];
  for (const f of readdirSync(dir).filter((n) => /^PIN-R\d+-.+\.md$/.test(n)).sort()) {
    const { data } = parseFrontMatter(readFileSync(join(dir, f), "utf8"), `baseline/${baseline}/${f}`);
    const d = data as Record<string, unknown>;
    pins.push({
      id: String(d.id),
      repo: String(d.repo),
      commit: String(d.commit),
      object_format: typeof d.object_format === "string" ? d.object_format : undefined,
      paths: d.paths && typeof d.paths === "object" ? (d.paths as Record<string, string>) : {},
      branch: typeof d.branch === "string" ? d.branch : undefined,
      upstream_pr: typeof d.upstream_pr === "string" ? d.upstream_pr : undefined,
    });
  }
  return { baseline, pins };
}

const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const HEX = /^[0-9a-f]{40}([0-9a-f]{24})?$/;
const enc = (s: string) => s.split("/").map(encodeURIComponent).join("/");

function json<T>(gh: GhRunner, path: string): T {
  return JSON.parse(gh(["api", "-X", "GET", path])) as T;
}

/** Whether a changed path is covered by a pin path key (exact, `dir/` prefix, or a simple `*` glob). */
export function matchesPinPath(key: string, file: string): boolean {
  if (key.endsWith("/")) return file.startsWith(key);
  if (key.includes("*")) return new RegExp(`^${key.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*")}$`).test(file);
  return key === file;
}

export function checkPin(pin: Pin, gh: GhRunner): PinDrift {
  const base: PinDrift = {
    pin: pin.id, repo: pin.repo, branch: pin.branch ?? "", pinned: pin.commit, head: "", status: "error", ahead_by: 0, behind_by: 0,
    files_touched: 0, files_truncated: false, normative_changed: [], pinned_paths_changed: [], fingerprint_changed: false, drift: true, immediate: false,
  };
  try {
    if (!REPO.test(pin.repo) || !HEX.test(pin.commit)) throw new Error("pin has no valid repo or full commit");
    const branch = pin.branch ?? json<{ default_branch: string }>(gh, `repos/${pin.repo}`).default_branch;
    base.branch = branch;
    const head = json<{ sha: string }>(gh, `repos/${pin.repo}/commits/${enc(branch)}`).sha;
    base.head = head;
    if (head === pin.commit) {
      base.status = "identical";
    } else {
      const cmp = json<{ status: string; ahead_by: number; behind_by: number; files?: { filename: string }[] }>(gh, `repos/${pin.repo}/compare/${pin.commit}...${head}`);
      base.status = cmp.status;
      base.ahead_by = cmp.ahead_by ?? 0;
      base.behind_by = cmp.behind_by ?? 0;
      const files = (cmp.files ?? []).map((f) => f.filename);
      base.files_touched = files.length;
      base.files_truncated = files.length >= 300; // the compare API lists at most 300 files
      base.normative_changed = files.filter((f) => NORMATIVE.some((re) => re.test(f)));
      base.pinned_paths_changed = files.filter((f) => Object.keys(pin.paths).some((k) => matchesPinPath(k, f)));
      base.fingerprint_changed = files.some((f) => FINGERPRINT.test(f));
    }
    if (pin.upstream_pr) {
      const m = /^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+) PR (\d+)$/.exec(pin.upstream_pr);
      if (!m) throw new Error("upstream_pr is not in the form owner/name PR <n>");
      const pr = json<{ state: string; merged?: boolean; merged_at?: string | null; head: { sha: string } }>(gh, `repos/${m[1]}/pulls/${m[2]}`);
      const merged = pr.merged === true || Boolean(pr.merged_at);
      base.pr = { ref: pin.upstream_pr, head: pr.head.sha, state: merged ? "merged" : pr.state, merged, head_moved: pr.head.sha !== pin.commit };
    }
    const prChanged = base.pr ? base.pr.head_moved || base.pr.state !== "open" : false;
    base.drift = base.status !== "identical" || prChanged;
    base.immediate = base.fingerprint_changed || prChanged;
  } catch (e) {
    if (e instanceof ReadOnlyViolation) throw e;
    base.error = (e as Error).message;
  }
  return base;
}

export function buildReport(root: string, gh: GhRunner, date: string): DriftReport {
  const { baseline, pins } = loadPins(root);
  const rows = pins.map((p) => checkPin(p, gh));
  return { baseline, date, pins: rows, drift: rows.filter((r) => r.drift).length, immediate: rows.filter((r) => r.immediate).length };
}

const short = (s: string) => (s ? s.slice(0, 12) : "-");

export function renderMarkdown(r: DriftReport): string {
  const lines = [
    `# Upstream drift report, ${r.date}`,
    "",
    `Baseline: \`${r.baseline}\`. Pins: ${r.pins.length}. Drifted: ${r.drift}. Immediate re-pin triggers: ${r.immediate}.`,
    "",
    "Operator artefact from `scripts/ops/upstream-drift.ts` (read-only GitHub GETs; nothing was opened or posted).",
    "Re-pin at most weekly on normative change, immediately on a PR head change, a fingerprint change or a merged PR",
    "(02 §7.3). A re-pin is a new `baseline/R<n>/` by maintainer-approved platform PR. Never contact upstream (F4).",
    "",
    "| Pin | Branch | Pinned | Head | Status | Ahead/behind | Files | Normative changed | Pinned paths changed | PR | Drift |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const p of r.pins) {
    const pr = p.pr ? `\`${p.pr.ref}\` ${p.pr.state}${p.pr.head_moved ? `, head ${short(p.pr.head)}` : ""}` : "-";
    const drift = p.error ? `error: ${p.error}` : p.immediate ? "**immediate**" : p.drift ? "yes" : "no";
    lines.push(
      `| ${p.pin} | \`${p.branch || "-"}\` | \`${short(p.pinned)}\` | \`${short(p.head)}\` | ${p.status} | ${p.ahead_by}/${p.behind_by} | ${p.files_touched}${p.files_truncated ? "+" : ""} | ${p.normative_changed.map((f) => `\`${f}\``).join(", ") || "-"} | ${p.pinned_paths_changed.map((f) => `\`${f}\``).join(", ") || "-"} | ${pr} | ${drift} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}

export function writeReport(r: DriftReport, outDir: string): { md: string; json: string } {
  mkdirSync(outDir, { recursive: true });
  const md = join(outDir, `${r.date}.md`);
  const js = join(outDir, `${r.date}.json`);
  writeFileSync(md, renderMarkdown(r));
  writeFileSync(js, `${JSON.stringify(r, null, 2)}\n`);
  return { md, json: js };
}

export function main(argv: string[], gh: GhRunner = realGh, log: (s: string) => void = console.log): number {
  const opt = (name: string) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  try {
    const root = resolve(opt("--root") ?? join(import.meta.dirname, "..", ".."));
    const date = opt("--date") ?? new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`--date ${date} is not YYYY-MM-DD`);
    const out = resolve(opt("--out") ?? join(root, "ops", "drift"));
    if (!existsSync(join(root, "baseline", "CURRENT"))) throw new Error(`${root}: no baseline/CURRENT`);
    const report = buildReport(root, gh, date);
    const files = writeReport(report, out);
    log(`drift: ${report.drift} of ${report.pins.length} pins (${report.immediate} immediate); wrote ${files.md} and ${files.json}`);
    if (report.pins.some((p) => p.error)) return 1;
    return report.drift > 0 ? 2 : 0;
  } catch (e) {
    log(`upstream-drift: ${(e as Error).message}`);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) process.exit(main(process.argv.slice(2)));
