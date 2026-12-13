// ADR 0014: the seed generators are bootstrap tools. Re-running one must never revert a file that a
// graph-curation, triage or baseline-update PR has changed since the R0 seed.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const MANIFEST = join(import.meta.dirname, "SEED-R0.sha256");
const seed = new Map(readFileSync(MANIFEST, "utf8").trim().split("\n").map((l) => [l.slice(66), l.slice(0, 64)] as const));
const sha = (b: string | Buffer) => createHash("sha256").update(b).digest("hex");

/** True when `file` may be (re)written: missing, or still byte-identical to the frozen seed. `--force` overrides. */
export function mayWrite(root: string, file: string): boolean {
  if (!existsSync(file) || process.argv.includes("--force")) return true;
  const rel = relative(root, file).split("\\").join("/");
  if (seed.get(rel) === sha(readFileSync(file))) return true;
  console.warn(`skip ${rel}: changed since the R0 seed (curated); pass --force to overwrite`);
  return false;
}
