// Runs `tofu fmt -check` and `tofu init -backend=false` + `tofu validate` for every root when tofu is on PATH.
// The working data lives under infra/.tofu-cache/<root> (gitignored), so re-runs are fast.
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { INFRA } from "./hcl.ts";

// Every root: bootstrap plus each infra/envs/<name> (a new root is validated without editing this file).
const ROOTS = ["bootstrap", ...readdirSync(join(INFRA, "envs")).sort().map((n) => `envs/${n}`)];

const hasTofu = spawnSync("tofu", ["version"], { encoding: "utf8" }).status === 0;

function tofu(args: string[], cwd: string, dataDir?: string): { status: number | null; out: string } {
  const env = { ...process.env, TF_IN_AUTOMATION: "1", ...(dataDir ? { TF_DATA_DIR: dataDir } : {}) };
  const r = spawnSync("tofu", args, { cwd, env, encoding: "utf8", timeout: 180_000 });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

describe.skipIf(!hasTofu)("tofu fmt and validate", () => {
  it("tofu fmt -check -recursive infra", () => {
    const r = tofu(["fmt", "-check", "-recursive", "-no-color", "."], INFRA);
    expect(r.out).toBe("");
    expect(r.status).toBe(0);
  });

  for (const root of ROOTS) {
    it(`${root}: init -backend=false and validate`, { timeout: 240_000 }, () => {
      const dir = join(INFRA, root);
      const data = join(INFRA, ".tofu-cache", root.replace("/", "-"));
      mkdirSync(data, { recursive: true });
      // -lockfile=readonly: the committed lock file must already cover this platform.
      const init = tofu(["init", "-backend=false", "-input=false", "-no-color", "-lockfile=readonly"], dir, data);
      expect(init.status, init.out).toBe(0);
      const v = tofu(["validate", "-no-color"], dir, data);
      expect(v.status, v.out).toBe(0);
      expect(v.out).toMatch(/The configuration is valid/);
    });
  }
});
