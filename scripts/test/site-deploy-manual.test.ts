// scripts/site/deploy-manual.sh (operator-only fallback, no attestation): run against a fake `aws` on PATH.
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "..", "..");
const SCRIPT = join(ROOT, "scripts", "site", "deploy-manual.sh");

function setup() {
  const dir = mkdtempSync(join(tmpdir(), "deploy-manual-"));
  const dist = join(dir, "dist");
  for (const [p, body] of Object.entries({ "index.html": "<h1>x</h1>", "about/index.html": "<p>a</p>", "_astro/app.Ab12Cd34.css": "a{}", "favicon.svg": "<svg/>", "data/content-manifest.json": "{}" })) {
    mkdirSync(join(dist, p, ".."), { recursive: true });
    writeFileSync(join(dist, p), body);
  }
  const bin = join(dir, "bin");
  mkdirSync(bin);
  const log = join(dir, "aws.log");
  writeFileSync(
    join(bin, "aws"),
    `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "${log}"
if [ "$1" = s3api ]; then printf 'site/index.html\\tsite/old.html\\tsite/_deploy/state.json\\tsite/data/content-manifest.json\\n'; fi
`,
  );
  chmodSync(join(bin, "aws"), 0o755);
  const run = (...args: string[]) => spawnSync("bash", [SCRIPT, ...args], { encoding: "utf8", env: { PATH: `${bin}:${process.env.PATH}`, HOME: dir } });
  const calls = () => readFileSync(log, "utf8").trim().split("\n");
  return { dist, run, calls };
}

describe("deploy-manual.sh (operator-only fallback)", () => {
  it("says loudly that it skips attestation", () => {
    const text = readFileSync(SCRIPT, "utf8");
    expect(text).toMatch(/OPERATOR-ONLY FALLBACK\. THIS SKIPS ATTESTATION VERIFICATION\./);
  });

  it("uploads with content types and cache headers, assets before HTML, deletes only stale site keys, invalidates", () => {
    const s = setup();
    const r = s.run("--bucket", "public-site", "--distribution", "E123ABC", "--dist", s.dist, "--no-build", "--yes", "--jobs", "2");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).toContain("OPERATOR-ONLY FALLBACK");
    const calls = s.calls();
    const cps = calls.filter((c) => c.startsWith("s3 cp "));
    expect(cps).toHaveLength(5);
    const cp = (key: string) => cps.find((c) => c.includes(`s3://public-site/site/${key} `))!;
    expect(cp("index.html")).toContain("--content-type text/html; charset=utf-8 --cache-control public, max-age=60, must-revalidate");
    expect(cp("_astro/app.Ab12Cd34.css")).toContain("--content-type text/css; charset=utf-8 --cache-control public, max-age=31536000, immutable");
    expect(cp("favicon.svg")).toContain("--content-type image/svg+xml --cache-control public, max-age=300");
    expect(cp("data/content-manifest.json")).toContain("--content-type application/json");
    const lastAsset = Math.max(...cps.map((c, i) => (/\.html /.test(c) ? -1 : i)));
    const firstHtml = cps.findIndex((c) => /\.html /.test(c));
    expect(lastAsset).toBeLessThan(firstHtml);
    expect(calls.filter((c) => c.startsWith("s3 rm "))).toEqual(["s3 rm s3://public-site/site/old.html --only-show-errors"]);
    expect(calls.at(-1)).toBe("cloudfront create-invalidation --distribution-id E123ABC --paths /*");
    expect(calls.every((c) => !c.includes("s3://public-site/data/"))).toBe(true);
  });

  it("dry run calls only the read-only list", () => {
    const s = setup();
    const r = s.run("--bucket", "public-site", "--distribution", "E123ABC", "--dist", s.dist, "--no-build", "--dry-run");
    expect(r.status, r.stderr).toBe(0);
    expect(s.calls()).toEqual([expect.stringMatching(/^s3api list-objects-v2 /)]);
    expect(r.stdout).toContain("DRY aws s3 rm s3://public-site/site/old.html");
  });

  it.each([
    [["--prefix", "data/"], /inside data/],
    [["--prefix", "../x/"], /prefix/],
    [["--prefix", "site"], /prefix/],
    [["--bucket", "Bad_Bucket"], /bucket/],
  ])("refuses %j", (extra, msg) => {
    const s = setup();
    const r = s.run("--bucket", "public-site", "--distribution", "E123ABC", "--dist", s.dist, "--no-build", "--yes", ...extra);
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(msg);
  });

  it("requires an https origin when it builds", () => {
    const s = setup();
    const r = s.run("--bucket", "public-site", "--distribution", "E123ABC", "--origin", "http://x", "--yes");
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/--origin/);
  });
});
