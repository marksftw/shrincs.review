import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parse as parseYaml } from "yaml";
import { parseFrontMatter } from "./frontmatter.ts";
import type {
  CommonFrontMatter, DecisionFrontMatter, FindingBundle, FindingFrontMatter, GovernanceRoster, GraveyardFrontMatter,
  LeadFrontMatter, PersonFile, PinFrontMatter, RecordFile, RepoContent, ReviewFrontMatter, TaskFrontMatter,
  WithdrawalFrontMatter,
} from "./model.ts";

function walk(dir: string, pred: (p: string) => boolean, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, pred, out);
    else if (pred(p)) out.push(p);
  }
  return out;
}

export function readRecord<F>(root: string, abs: string): RecordFile<F> {
  const rel = relative(root, abs).split("\\").join("/");
  const { data, body } = parseFrontMatter(readFileSync(abs, "utf8"), rel);
  return { path: rel, data: data as F, body };
}

function records<F>(root: string, dir: string, re: RegExp): RecordFile<F>[] {
  return walk(join(root, dir), (p) => re.test(p.split("/").pop() ?? "")).map((p) => readRecord<F>(root, p));
}

function readYaml<T>(path: string, fallback: T): T {
  if (!existsSync(path)) return fallback;
  return (parseYaml(readFileSync(path, "utf8"), { schema: "core" }) as T) ?? fallback;
}

export function loadGovernance(root: string): GovernanceRoster {
  const g = join(root, "governance");
  return {
    maintainers: readYaml(join(g, "maintainers.yaml"), { maintainers: [] as GovernanceRoster["maintainers"] }).maintainers ?? [],
    badges: readYaml(join(g, "badges.yaml"), { badges: [] as GovernanceRoster["badges"] }).badges ?? [],
    tier_overrides: readYaml(join(g, "tier-overrides.yaml"), { tier_overrides: [] as GovernanceRoster["tier_overrides"] }).tier_overrides ?? [],
    conflicts: readYaml(join(g, "conflicts.yaml"), { conflicts: [] as GovernanceRoster["conflicts"] }).conflicts ?? [],
  };
}

export function loadFindings(root: string): FindingBundle[] {
  const base = join(root, "findings");
  if (!existsSync(base)) return [];
  const out: FindingBundle[] = [];
  for (const name of readdirSync(base).sort()) {
    if (!/^FND-\d{6,}$/.test(name)) continue;
    const dir = join(base, name);
    const findingPath = join(dir, "finding.md");
    if (!existsSync(findingPath)) continue;
    const withdrawalPath = join(dir, "withdrawal.md");
    out.push({
      dir: relative(root, dir),
      finding: readRecord<FindingFrontMatter>(root, findingPath),
      reviews: records<ReviewFrontMatter>(root, relative(root, join(dir, "reviews")), /^REV-\d+\.md$/),
      decisions: records<DecisionFrontMatter>(root, relative(root, join(dir, "decisions")), /^DEC-\d+\.md$/),
      withdrawal: existsSync(withdrawalPath) ? readRecord<WithdrawalFrontMatter>(root, withdrawalPath) : undefined,
      evidence: walk(join(dir, "evidence"), () => true).map((p) => relative(root, p)),
    });
  }
  return out;
}

/** Load every record in a repo checkout. Throws on malformed front matter (CI rejects those, REQ-1101). */
export function loadRepo(root: string): RepoContent {
  const currentPath = join(root, "baseline", "CURRENT");
  const baselineCurrent = existsSync(currentPath) ? readFileSync(currentPath, "utf8").trim() : "R0";
  const nodes = [
    ...records<CommonFrontMatter>(root, "graph", /^(CON|SPC|COD|IMP|QST)-.+\.md$/),
    ...records<CommonFrontMatter>(root, "explainer/modules", /^EXP-.+\.md$/),
    ...records<CommonFrontMatter>(root, "proofs/registry", /^PRF-.+\.md$/),
    ...records<CommonFrontMatter>(root, "crosstest/vectors", /^TVS-.+\.md$/),
    ...walk(join(root, "crosstest/adapters"), (p) => /\/ADP-[^/]+\/ADP-[^/]+\.md$/.test(p)).map((p) => readRecord<CommonFrontMatter>(root, p)),
  ];
  return {
    root,
    baselineCurrent,
    pins: records<PinFrontMatter>(root, "baseline", /^PIN-R\d+-.+\.md$/),
    tasks: records<TaskFrontMatter>(root, "tasks", /^TASK-\d+\.md$/),
    findings: loadFindings(root),
    reviews: records<ReviewFrontMatter>(root, "reviews", /^REV-\d+\.md$/),
    decisions: records<DecisionFrontMatter>(root, "decisions", /^DEC-\d+\.md$/),
    leads: records<LeadFrontMatter>(root, "leads", /^LEAD-\d+\.md$/),
    graveyard: records<GraveyardFrontMatter>(root, "graveyard", /^GRV-\d+\.md$/),
    nodes,
    coverage: records<Record<string, unknown>>(root, "findings/coverage", /^COV-.+\.md$/),
    people: records<PersonFile>(root, "people", /^u\d+\.md$/),
    governance: loadGovernance(root),
  };
}
