// Issue 404: on Windows node:path `join` yields backslashes, so name and path predicates written for "/" matched
// nothing and `validate` loaded 0 tasks, 0 pins and 0 nodes. CI is Linux, so these tests drive the path helpers with
// `path.win32` and Windows-style strings.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, posix, win32 } from "node:path";
import { describe, expect, it } from "vitest";
import { isAdapterRecord, loadFindings, loadRepo, nameMatches, repoPath, toPosix } from "../src/loader.ts";
import { conRec, findingData, pinRec } from "./fixtures.ts";
import { stringify } from "yaml";

const WIN_ROOT = "C:\\work\\shrincs.review";

describe("loader paths are platform independent (issue 404)", () => {
  it("matches record file names in Windows paths", () => {
    const task = win32.join(WIN_ROOT, "tasks", "TASK-000362.md");
    expect(task).toBe("C:\\work\\shrincs.review\\tasks\\TASK-000362.md");
    expect(nameMatches(/^TASK-\d+\.md$/, win32.basename)(task)).toBe(true);
    expect(nameMatches(/^PIN-R\d+-.+\.md$/, win32.basename)(win32.join(WIN_ROOT, "baseline", "R1", "PIN-R1-bip.md"))).toBe(true);
    expect(nameMatches(/^(CON|SPC|COD|IMP|QST)-.+\.md$/, win32.basename)(win32.join(WIN_ROOT, "graph", "spec", "SPC-shrincs-md.md"))).toBe(true);
    expect(nameMatches(/^TASK-\d+\.md$/, win32.basename)(win32.join(WIN_ROOT, "tasks", "README.md"))).toBe(false);
    // The old predicate, `re.test(p.split("/").pop())`, saw the whole path and failed the `^` anchor.
    expect(/^TASK-\d+\.md$/.test(task.split("/").pop() ?? "")).toBe(false);
  });
  it("matches the same names in POSIX paths", () => {
    expect(nameMatches(/^TASK-\d+\.md$/, posix.basename)("/work/shrincs.review/tasks/TASK-000362.md")).toBe(true);
    expect(nameMatches(/^TASK-\d+\.md$/)(join("/work", "tasks", "TASK-000362.md"))).toBe(true);
    expect(nameMatches(/^TASK-\d+\.md$/)(join("/work", "TASK-000362.md", "notes.md"))).toBe(false);
  });
  it("recognises adapter records with either separator", () => {
    expect(isAdapterRecord(win32.join(WIN_ROOT, "crosstest", "adapters", "ADP-ref", "ADP-ref.md"))).toBe(true);
    expect(isAdapterRecord("/work/crosstest/adapters/ADP-ref/ADP-ref.md")).toBe(true);
    expect(isAdapterRecord(win32.join(WIN_ROOT, "crosstest", "adapters", "ADP-ref", "README.md"))).toBe(false);
    expect(isAdapterRecord(win32.join(WIN_ROOT, "crosstest", "adapters", "ADP-ref.md"))).toBe(false);
  });
  it("gives repo-relative paths with forward slashes", () => {
    expect(toPosix("findings\\FND-000001\\evidence\\a\\poc.py")).toBe("findings/FND-000001/evidence/a/poc.py");
    expect(repoPath(WIN_ROOT, win32.join(WIN_ROOT, "findings", "FND-000001"), win32.relative)).toBe("findings/FND-000001");
    expect(repoPath(WIN_ROOT, win32.join(WIN_ROOT, "findings", "FND-000001", "evidence", "poc.py"), win32.relative)).toBe("findings/FND-000001/evidence/poc.py");
    expect(repoPath("/work", "/work/tasks/TASK-000001.md", posix.relative)).toBe("tasks/TASK-000001.md");
  });
  it("still loads records, finding directories and evidence from a real checkout", () => {
    const root = mkdtempSync(join(tmpdir(), "shrincs-loader-"));
    const write = (path: string, text: string) => {
      mkdirSync(join(root, path, ".."), { recursive: true });
      writeFileSync(join(root, path), text);
    };
    const pin = pinRec();
    write(pin.path, `---\n${stringify(pin.data)}---\nBody.\n`);
    write("graph/concepts/CON-a.md", `---\n${stringify(conRec("a").data)}---\nBody.\n`);
    write("crosstest/adapters/ADP-ref/ADP-ref.md", `---\n${stringify({ id: "ADP-ref" })}---\nBody.\n`);
    write("crosstest/adapters/ADP-ref/README.md", "not a record\n");
    write("findings/FND-000001/finding.md", `---\n${stringify(findingData("FND-000001"))}---\nBody.\n`);
    write("findings/FND-000001/evidence/sub/poc.txt", "x\n");
    const repo = loadRepo(root);
    expect(repo.pins.map((p) => p.path)).toEqual([pin.path]);
    expect(repo.nodes.map((n) => n.path).sort()).toEqual(["crosstest/adapters/ADP-ref/ADP-ref.md", "graph/concepts/CON-a.md"]);
    const [bundle] = loadFindings(root);
    expect(bundle?.dir).toBe("findings/FND-000001");
    expect(bundle?.evidence).toEqual(["findings/FND-000001/evidence/sub/poc.txt"]);
  });
});
