// The API host release version (session 22): bug reports' server record showed "Release: dev" in production because
// nothing set RELEASE_VERSION. Order: RELEASE_VERSION, then `version` in RELEASE_FILE (the systemd unit sets
// /opt/shrincs/current/release.json), then <CONTENT_ROOT>/../release.json (the release layout), else "dev".
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const VERSION = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
let cached: { key: string; value: string } | undefined;

export function releaseVersion(env: Record<string, string | undefined> = process.env): string {
  const explicit = env.RELEASE_VERSION?.trim();
  if (explicit) return explicit;
  const files = [env.RELEASE_FILE, env.CONTENT_ROOT ? join(dirname(resolve(env.CONTENT_ROOT)), "release.json") : undefined].filter((f): f is string => !!f);
  const key = files.join("\n");
  if (cached?.key === key) return cached.value;
  let value = "dev";
  for (const f of files) {
    try {
      if (!existsSync(f)) continue;
      const v = (JSON.parse(readFileSync(f, "utf8")) as { version?: unknown }).version;
      if (typeof v === "string" && VERSION.test(v)) { value = v; break; }
    } catch { /* unreadable or not JSON: try the next one */ }
  }
  cached = { key, value };
  return value;
}
