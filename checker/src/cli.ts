#!/usr/bin/env bun
// Local checker (REQ-565). Same rules CI uses.
// Usage: bun checker/src/cli.ts validate [repoRoot] [--json] [--quiet-flags]
//        bun checker/src/cli.ts derive [repoRoot]      (prints derived outcomes as JSON, REQ-5101)
import { resolve } from "node:path";
import { deriveAll, defaultContext } from "./derive.ts";
import { loadRepo } from "./loader.ts";
import { loadPolicy } from "./policy.ts";
import { validateRepo } from "./validate.ts";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [cmd = "validate", rootArg = "."] = args.filter((a) => !a.startsWith("--"));
const root = resolve(rootArg);

if (cmd === "validate") {
  const started = performance.now();
  const { repo, issues } = validateRepo(root);
  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "flag");
  if (flags.has("--json")) {
    console.log(JSON.stringify({ errors, flags: warnings }, null, 2));
  } else {
    for (const i of errors) console.error(`error ${i.path}: [${i.rule}] ${i.message}`);
    if (!flags.has("--quiet-flags")) for (const i of warnings) console.warn(`flag  ${i.path}: [${i.rule}] ${i.message}`);
    const ms = Math.round(performance.now() - started);
    console.log(
      `${errors.length ? "FAIL" : "ok"}: ${errors.length} error(s), ${warnings.length} flag(s); ` +
        `${repo.tasks.length} tasks, ${repo.findings.length} findings, ${repo.pins.length} pins, ${repo.nodes.length} nodes (${ms} ms)`,
    );
  }
  process.exit(errors.length ? 1 : 0);
} else if (cmd === "derive") {
  const policy = loadPolicy(root);
  const repo = loadRepo(root);
  console.log(JSON.stringify(deriveAll(repo, defaultContext(policy, repo)), null, 2));
} else {
  console.error(`unknown command: ${cmd} (expected validate or derive)`);
  process.exit(2);
}
