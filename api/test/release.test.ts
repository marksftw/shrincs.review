import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { releaseVersion } from "../src/release.ts";

describe("releaseVersion (session 22: bug reports showed Release: dev in production)", () => {
  const root = mkdtempSync(join(tmpdir(), "rel-"));
  mkdirSync(join(root, "content"));
  writeFileSync(join(root, "release.json"), `${JSON.stringify({ schema: "shrincs-api-host-release/1", version: "2026.12.11-1" }, null, 2)}\n`);
  const other = join(root, "other.json");
  writeFileSync(other, JSON.stringify({ version: "9.9.9" }));

  it("RELEASE_VERSION wins", () => {
    expect(releaseVersion({ RELEASE_VERSION: "1.2.3", RELEASE_FILE: other })).toBe("1.2.3");
  });
  it("then RELEASE_FILE (set by the systemd unit)", () => {
    expect(releaseVersion({ RELEASE_FILE: other, CONTENT_ROOT: join(root, "content") })).toBe("9.9.9");
  });
  it("then release.json next to CONTENT_ROOT (the release layout)", () => {
    expect(releaseVersion({ CONTENT_ROOT: join(root, "content") })).toBe("2026.12.11-1");
  });
  it("falls back to dev when nothing is there or the file is bad", () => {
    expect(releaseVersion({})).toBe("dev");
    const bad = join(root, "bad.json");
    writeFileSync(bad, "{not json");
    expect(releaseVersion({ RELEASE_FILE: bad })).toBe("dev");
    expect(releaseVersion({ RELEASE_FILE: join(root, "missing.json") })).toBe("dev");
  });
});
