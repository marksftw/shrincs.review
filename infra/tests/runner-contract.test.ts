// Cross-checks between pieces written separately against infra/images/runner/CONTRACT.md.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hostReport } from "./phase4/read-result.ts";

const agent = readFileSync(new URL("../images/runner/agent/shrincs-agent.py", import.meta.url), "utf8");
const provision = readFileSync(new URL("../images/runner/provision.sh", import.meta.url), "utf8");
const phase4 = readFileSync(new URL("./phase4/run-phase4.sh", import.meta.url), "utf8");

describe("runner contract cross-checks", () => {
  it("the agent's host report keys are the ones run-phase4.sh greps for", () => {
    const keys = [...agent.matchAll(/"(root_fs_(?:bytes|inodes)_free_(?:before|after))"/g)].map((m) => m[1]!);
    expect(new Set(keys).size).toBe(4);
    const log = ["x", "== host report ==", ...keys.map((k, i) => `${k}=${1000 + i}`), "container_exit=1"].join("\n");
    const rep = hostReport(log);
    for (const k of keys) expect(rep.get(k)).toBeDefined();
    for (const pat of ["root[a-z0-9_]*byte[a-z0-9_]*before", "root[a-z0-9_]*byte[a-z0-9_]*after", "root[a-z0-9_]*inode[a-z0-9_]*before", "root[a-z0-9_]*inode[a-z0-9_]*after"]) {
      expect(phase4).toContain(pat);
      expect(keys.some((k) => new RegExp(`^[a-z0-9_]*${pat}[a-z0-9_]*$`).test(k))).toBe(true);
    }
  });

  it("the agent reads the harness tag where provision.sh writes it", () => {
    expect(provision).toMatch(/"harness": \{"tag": facts\.get\("harness_tag"/);
    expect(provision).toContain('tag="localhost/shrincs-harness:${rootfs_sha:0:12}"');
    expect(agent).toContain('m["harness"]["tag"]');
    expect(agent).toContain('TAG_RE = re.compile(r"^localhost/shrincs-harness:[0-9a-f]{12}$")');
  });

  it("the agent preallocates the work volume (tar-bomb test assumes it)", () => {
    expect(agent).toContain('["fallocate", "-l"');
    expect(agent).not.toMatch(/\["truncate", "-s"/);
  });
});
