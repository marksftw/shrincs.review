import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stringify } from "yaml";
import { describe, expect, it } from "vitest";
import { validateRepo } from "../src/validate.ts";
import { ROOT, conRec, findingData, pinRec, reviewRec, spcRec } from "./fixtures.ts";

function tempRepo(): string {
  const dir = mkdtempSync(join(tmpdir(), "shrincs-check-"));
  cpSync(join(ROOT, "policy"), join(dir, "policy"), { recursive: true });
  mkdirSync(join(dir, "baseline"), { recursive: true });
  writeFileSync(join(dir, "baseline", "CURRENT"), "R0\n");
  return dir;
}

function write(root: string, path: string, data: unknown, body = "Body.\n") {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), `---\n${stringify(data)}---\n${body}`);
}

describe("validate (REQ-565)", () => {
  it("passes on an empty repo", () => {
    expect(validateRepo(tempRepo()).issues.filter((i) => i.level === "error")).toEqual([]);
  });
  it("passes on a small consistent repo", () => {
    const root = tempRepo();
    const pin = pinRec();
    write(root, pin.path, pin.data);
    write(root, "graph/spec/SPC-root.md", spcRec("root").data);
    write(root, "graph/concepts/CON-a.md", conRec("a").data);
    write(root, "findings/FND-000001/finding.md", findingData("FND-000001"));
    const r = reviewRec("FND-000001", 2, "valid");
    write(root, r.path, r.data);
    const { repo, issues } = validateRepo(root);
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    expect(repo.findings[0]?.reviews).toHaveLength(1);
  });
  it("reports malformed front matter instead of throwing", () => {
    const root = tempRepo();
    mkdirSync(join(root, "graph/concepts"), { recursive: true });
    writeFileSync(join(root, "graph/concepts/CON-bad.md"), "no front matter\n");
    expect(validateRepo(root).issues.map((i) => i.rule)).toContain("schema.front-matter");
  });
  it("CLI exits non-zero on errors and zero on flags only", () => {
    const root = tempRepo();
    write(root, "graph/concepts/CON-a.md", conRec("a").data, "<!-- hidden -->\n");
    const ok = spawnSync("bun", [join(ROOT, "checker/src/cli.ts"), "validate", root], { encoding: "utf8" });
    expect(ok.status).toBe(0);
    expect(ok.stderr).toContain("content.html-comment");
    write(root, "graph/concepts/CON-b.md", { ...conRec("b").data, status: "accepted" });
    const bad = spawnSync("bun", [join(ROOT, "checker/src/cli.ts"), "validate", root], { encoding: "utf8" });
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain("schema.derived-field");
  });
});
