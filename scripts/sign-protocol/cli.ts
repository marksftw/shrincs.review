// `bun run sign-protocol <version> [--key <path>] [--dry-run]` (owner's machine only; see core.ts and
// docs/adr/0017-one-command-protocol-signing.md). Exit codes: 0 ok, 1 a command or verification failed,
// 2 bad usage, 3 refused (CI), 4 a precondition failed (hash mismatch, git signing config, missing files).
import { spawnSync } from "node:child_process";
import { accessSync, constants } from "node:fs";
import { delimiter, join, resolve } from "node:path";
import { EXIT, SignError, parseArgs, signProtocol, type Deps } from "./core.ts";

export function hasCommand(name: string, path = process.env.PATH ?? ""): boolean {
  for (const dir of path.split(delimiter)) {
    if (!dir) continue;
    try {
      accessSync(join(dir, name), constants.X_OK);
      return true;
    } catch {
      // not here
    }
  }
  return false;
}

export const realDeps = (): Deps => ({
  run(cmd, args, opts = {}) {
    const r = spawnSync(cmd, args, { cwd: opts.cwd, stdio: opts.interactive ? "inherit" : ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
    return { code: r.status ?? 1, stdout: r.stdout ?? Buffer.alloc(0), stderr: r.stderr ? r.stderr.toString("utf8") : (r.error?.message ?? "") };
  },
  hasCommand: (n) => hasCommand(n),
  env: process.env,
  log: (l) => console.log(l),
});

export function main(argv: string[], deps: Deps = realDeps()): number {
  try {
    return signProtocol(parseArgs(argv), deps);
  } catch (e) {
    if (e instanceof SignError) {
      console.error(`sign-protocol: ${e.message}`);
      return e.code;
    }
    console.error(`sign-protocol: ${(e as Error).message}`);
    return EXIT.failed;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) process.exit(main(process.argv.slice(2)));
