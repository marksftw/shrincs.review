// Small helpers shared by the packaging commands.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

export const sha256Hex = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
export const sha256B64 = (b: Uint8Array): string => createHash("sha256").update(b).digest("base64");
export const sha512B64 = (b: Uint8Array): string => createHash("sha512").update(b).digest("base64");

export function run(cmd: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv): string {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", env: env ?? process.env, maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status}):\n${r.stderr}${r.stdout}`);
  return r.stdout;
}

/** `<short sha>` of HEAD, with `-dirty` when tracked files differ from HEAD. */
export function gitVersion(repoRoot: string): string {
  const sha = run("git", ["rev-parse", "--short", "HEAD"], repoRoot).trim();
  const dirty = run("git", ["status", "--porcelain", "--untracked-files=no"], repoRoot).trim() !== "";
  return dirty ? `${sha}-dirty` : sha;
}

export const VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

/** Bundle one entrypoint with `bun build`; returns the output text. Paths in the output are relative to `cwd`. */
export function bunBuild(entry: string, outfile: string, cwd: string, opts: { target: "node" | "bun"; banner?: string; external?: string[] }): void {
  const args = ["build", entry, "--target", opts.target, "--format", "esm", "--outfile", outfile];
  if (opts.banner) args.push("--banner", opts.banner);
  for (const e of opts.external ?? []) args.push("--external", e);
  run(process.execPath.endsWith("bun") ? process.execPath : "bun", args, cwd);
}
