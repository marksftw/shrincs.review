// Phase 4: read a downloaded results/<role-id>:<iid>/result.tar.zst exactly the way the result-collector does
// (03 §2.3 B Outputs/Logs; REQ-577; CONTRACT §7, §8). Uses the collector's own decompress / readTar /
// parseManifest / sanitizeLog, so nothing from the archive is written to disk and the printed log is sanitized.
//
//   bun infra/tests/phase4/read-result.ts <result.tar.zst> --instance <iid> [--job-type harness-untrusted]
//        [--isolation] [--host-report] [--no-log]
//
// Sources (CONTRACT §6.7/§6.8): container output only ever lands in log.txt, which is untrusted and comes first, so
// host facts are read ONLY from host.txt (agent-written, quarantine test jobs) and container isolation results ONLY
// from log.txt. A `where=host` summary or a `== host report ==` header printed by the container is ignored.
//
// Output (stdout): `MANIFEST <json>`, `HOSTFILE present|absent`; with --isolation, per source, one
// `ISOLATION <json>` per SHRINCS-ISOLATION summary line (container: log.txt, where=container only; host: host.txt
// `== host isolation ==` section, where=host only), `ISOCHECK <where> PASS|FAIL|SKIP <id>` per check line and
// `ISOINFO <where> staging=<fqdn|?> results=<fqdn|?>` per suite INFO line; with --host-report
// `HOSTREPORT <key>=<int>` for each numeric field in host.txt's `== host report ==` section; then the sanitized
// log (`----- log ... -----` to `----- end log -----`) and host.txt (`----- host.txt -----` to `----- end host.txt -----`).
// Exit 0 ok, 1 unreadable result, 2 usage.
import { readFileSync, statSync } from "node:fs";
import { decompress, parseManifest, readTar, ResultError } from "../../lambdas/result-collector/result.ts";
import { sanitizeLog } from "../../lambdas/result-collector/sanitize.ts";

const RESULT_MAX_BYTES = 100 * 1024 * 1024; // RESULT_MAX_MIB
const UNPACKED_MAX_BYTES = 128 * 1024 * 1024; // RESULT_UNPACKED_MAX_MIB
const LOG_MAX_BYTES = 20 * 1024 * 1024; // LOG_MAX_MIB

export interface IsolationSummary {
  where: string;
  pass: number;
  fail: number;
  skip: number;
  failed: string[];
}

/** Every well-formed `SHRINCS-ISOLATION {...}` summary line in a (sanitized) log. */
export function isolationSummaries(log: string): IsolationSummary[] {
  const out: IsolationSummary[] = [];
  for (const line of log.split("\n")) {
    const m = /SHRINCS-ISOLATION (\{.*\})\s*$/.exec(line);
    if (!m) continue;
    try {
      const j = JSON.parse(m[1]!) as Record<string, unknown>;
      const ints = ["pass", "fail", "skip"].every((k) => Number.isInteger(j[k]) && (j[k] as number) >= 0);
      if (typeof j.where === "string" && ints && Array.isArray(j.failed) && j.failed.every((x) => typeof x === "string")) {
        out.push({ where: j.where, pass: j.pass as number, fail: j.fail as number, skip: j.skip as number, failed: j.failed as string[] });
      }
    } catch {
      // not a summary line
    }
  }
  return out;
}

export interface IsolationCheck {
  status: "PASS" | "FAIL" | "SKIP";
  id: string;
}

/** Every `PASS|FAIL|SKIP <id> ...` check line (check-isolation.sh, CONTRACT §7). */
export function isolationChecks(text: string): IsolationCheck[] {
  const out: IsolationCheck[] = [];
  for (const line of text.split("\n")) {
    const m = /^(PASS|FAIL|SKIP) ([a-z0-9][a-z0-9.-]*)(?: |$)/.exec(line);
    if (m) out.push({ status: m[1] as IsolationCheck["status"], id: m[2]! });
  }
  return out;
}

/** The suite's `INFO where=<w> curl=<n> staging=<fqdn|?> results=<fqdn|?>` lines. */
export function isolationInfo(text: string): { where: string; staging: string; results: string }[] {
  const out: { where: string; staging: string; results: string }[] = [];
  for (const line of text.split("\n")) {
    const m = /^INFO where=([a-z]+) curl=[01] staging=(\S+) results=(\S+)$/.exec(line);
    if (m) out.push({ where: m[1]!, staging: m[2]!, results: m[3]! });
  }
  return out;
}

/** The body of one `== <name> ==` section (to the next `== ... ==` header or the end); "" if absent. */
export function section(text: string, name: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.trim() === `== ${name} ==`);
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^== .* ==$/.test(l.trim()));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
}

/** Isolation lines from one trusted source, keeping only the expected `where`. */
export function isolationLines(text: string, where: "host" | "container"): string[] {
  const out: string[] = [];
  for (const s of isolationSummaries(text)) if (s.where === where) out.push(`ISOLATION ${JSON.stringify(s)}`);
  for (const c of isolationChecks(text)) out.push(`ISOCHECK ${where} ${c.status} ${c.id}`);
  for (const i of isolationInfo(text)) if (i.where === where) out.push(`ISOINFO ${where} staging=${i.staging} results=${i.results}`);
  return out;
}

/**
 * Numeric fields of the `== host report ==` section (to the next `== ... ==` header or the end). Accepts
 * `key=value`, `key: value` and JSON-object lines; nested JSON keys are joined with `_`. Keys are lower-cased.
 */
export function hostReport(log: string): Map<string, number> {
  const out = new Map<string, number>();
  const lines = log.split("\n");
  const start = lines.findIndex((l) => l.trim() === "== host report ==");
  if (start < 0) return out;
  const put = (k: string, v: number) => {
    const key = k.toLowerCase().replace(/[^a-z0-9_]+/g, "_");
    if (Number.isFinite(v) && !out.has(key)) out.set(key, v);
  };
  const walk = (prefix: string, v: unknown) => {
    if (typeof v === "number") put(prefix, v);
    else if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) walk(prefix ? `${prefix}_${k}` : k, x);
  };
  for (const line of lines.slice(start + 1)) {
    const t = line.trim();
    if (/^== .* ==$/.test(t)) break;
    if (t.startsWith("{")) {
      try {
        walk("", JSON.parse(t));
        continue;
      } catch {
        // fall through to key=value parsing
      }
    }
    for (const m of t.matchAll(/([A-Za-z][A-Za-z0-9_.-]*)\s*[=:]\s*(-?\d+)\b/g)) put(m[1]!, Number(m[2]));
  }
  return out;
}

function main(argv: string[]): number {
  const args = [...argv];
  const file = args.shift();
  let instance = "";
  let jobType = "harness-untrusted";
  let isolation = false;
  let host = false;
  let showLog = true;
  while (args.length) {
    const a = args.shift();
    if (a === "--instance") instance = args.shift() ?? "";
    else if (a === "--job-type") jobType = args.shift() ?? "";
    else if (a === "--isolation") isolation = true;
    else if (a === "--host-report") host = true;
    else if (a === "--no-log") showLog = false;
    else {
      process.stderr.write(`unknown argument ${a}\n`);
      return 2;
    }
  }
  if (!file || !/^i-[0-9a-f]{8,17}$/.test(instance) || !jobType) {
    process.stderr.write("usage: read-result.ts <result.tar.zst> --instance <iid> [--job-type t] [--isolation] [--host-report] [--no-log]\n");
    return 2;
  }
  try {
    if (statSync(file).size > RESULT_MAX_BYTES) throw new ResultError("too-large");
    const files = readTar(decompress(readFileSync(file), UNPACKED_MAX_BYTES));
    const manifest = parseManifest(files.get("manifest.json"), { instance_id: instance, job_type: jobType });
    const { text, truncated } = sanitizeLog(files.get("log.txt") ?? new Uint8Array(), LOG_MAX_BYTES);
    const hostRaw = files.get("host.txt");
    const hostText = hostRaw ? sanitizeLog(hostRaw, LOG_MAX_BYTES).text : "";
    const out: string[] = [`MANIFEST ${JSON.stringify(manifest)}`, `HOSTFILE ${hostRaw ? "present" : "absent"}`];
    if (isolation) out.push(...isolationLines(text, "container"), ...isolationLines(section(hostText, "host isolation"), "host"));
    if (host) for (const [k, v] of hostReport(hostText)) out.push(`HOSTREPORT ${k}=${v}`);
    if (showLog) out.push(`----- log (truncated: ${truncated}) -----`, text, "----- end log -----");
    if (showLog && hostRaw) out.push("----- host.txt -----", hostText, "----- end host.txt -----");
    process.stdout.write(`${out.join("\n")}\n`);
    return 0;
  } catch (e) {
    const code = e instanceof ResultError ? e.code : (e as Error).message;
    process.stdout.write(`RESULT-ERROR ${code}\n`);
    return 1;
  }
}

if (/read-result\.ts$/.test(process.argv[1] ?? "")) process.exit(main(process.argv.slice(2)));
