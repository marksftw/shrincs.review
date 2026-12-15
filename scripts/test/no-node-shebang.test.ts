// CI has Bun but no Node (run 48679013039). Test stubs must not need `node` on PATH: a `#!/usr/bin/env node` stub
// fails there with "/usr/bin/env: 'node': No such file or directory". Stubs use bash/sh, or run JS through
// process.execPath (see infra/tests/runner-bake.test.ts).
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const DIRS = ["infra/tests", "scripts/test", "scripts", "infra/images", "infra/host", "tests"];

function files(dir: string): string[] {
  let out: string[] = [];
  let ents;
  try { ents = readdirSync(join(root, dir), { withFileTypes: true }); } catch { return []; }
  for (const e of ents) {
    const rel = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules") out = out.concat(files(rel)); }
    else if (/\.(ts|sh|js|mjs|cjs|py)$/.test(e.name) || !e.name.includes(".")) out.push(rel);
  }
  return out;
}

describe("no test or script depends on a node binary on PATH", () => {
  it("has no `env node` shebang", () => {
    const self = "scripts/test/no-node-shebang.test.ts";
    const bad = [...new Set(DIRS.flatMap(files))].filter((f) => f !== self && /#!\s*\/usr\/bin\/env node\b/.test(readFileSync(join(root, f), "utf8")));
    expect(bad).toEqual([]);
  });
});
