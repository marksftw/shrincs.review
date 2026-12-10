#!/usr/bin/env bun
// Local checker (REQ-565). Same rules CI uses. Usage: bun checker/src/cli.ts validate [repoRoot]
import { resolve } from "node:path";
import { loadRepo } from "./loader.ts";
import { loadPolicy } from "./policy.ts";

const [cmd = "validate", rootArg = "."] = process.argv.slice(2);
const root = resolve(rootArg);
if (cmd === "validate") {
  loadPolicy(root);
  const repo = loadRepo(root);
  console.log(`ok: ${repo.tasks.length} tasks, ${repo.findings.length} findings, ${repo.pins.length} pins, ${repo.nodes.length} nodes`);
} else {
  console.error(`unknown command: ${cmd}`);
  process.exit(2);
}
