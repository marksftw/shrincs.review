// Lambda packaging: every infra/lambdas/<name>/ with a main.ts becomes dist/lambda/<name>.zip holding a single
// ESM bundle `index.mjs` (handler `index.handler`, Node 22). Zips are deterministic (scripts/package/zip.ts).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { bunBuild, sha256B64, sha256Hex } from "./util.ts";
import { createZip } from "./zip.ts";

/** Lets bundled CommonJS dependencies `require()` Node builtins inside an ESM bundle. */
export const ESM_REQUIRE_BANNER = 'import { createRequire as __shrincsCreateRequire } from "node:module"; const require = __shrincsCreateRequire(import.meta.url);';

export interface LambdaArtifact {
  name: string;
  zip: string;
  handler: "index.handler";
  runtime: "nodejs22.x";
  bytes: number;
  sha256: string;
  /** base64(sha256(zip)): the value OpenTofu's `source_code_hash` expects. */
  base64_sha256: string;
  /** `REQUIRED_ENV` exported by main.ts (the build fails when it cannot be read). */
  required_env: string[];
}

export interface LambdaManifest {
  schema: "shrincs-lambda-manifest/1";
  version: string;
  functions: LambdaArtifact[];
}

export function findLambdas(lambdasDir: string): string[] {
  if (!existsSync(lambdasDir)) return [];
  return readdirSync(lambdasDir)
    .filter((n) => /^[a-z0-9][a-z0-9-]*$/.test(n) && statSync(join(lambdasDir, n)).isDirectory() && existsSync(join(lambdasDir, n, "main.ts")))
    .sort();
}

/**
 * Import the bundle with Bun (always present: it runs this packager) under an empty environment and read
 * REQUIRED_ENV. Fails loudly: a lambda that cannot be imported or lacks REQUIRED_ENV stops the build.
 */
export function readRequiredEnv(bundle: string, name = bundle): string[] {
  const code = `const m = await import(${JSON.stringify(bundle)}); const r = m.REQUIRED_ENV;
if (!Array.isArray(r) || !r.every((x) => typeof x === "string")) { console.error("REQUIRED_ENV missing or not a string array"); process.exit(3); }
process.stdout.write(JSON.stringify(r));`;
  const bun = process.execPath.endsWith("bun") ? process.execPath : "bun";
  const r = spawnSync(bun, ["-e", code], { encoding: "utf8", timeout: 30_000, env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "/tmp" } });
  if (r.error) throw new Error(`lambda ${name}: cannot run ${bun} to read REQUIRED_ENV: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`lambda ${name}: reading REQUIRED_ENV failed (exit ${r.status}): ${(r.stderr || r.stdout).trim().slice(0, 500)}`);
  return JSON.parse(r.stdout) as string[];
}

export function packageLambdas(opts: { repoRoot: string; lambdasDir: string; outDir: string; version: string; external?: string[]; log?: (s: string) => void }): LambdaManifest {
  const log = opts.log ?? ((s: string) => console.log(s));
  mkdirSync(opts.outDir, { recursive: true });
  const functions: LambdaArtifact[] = [];
  const work = mkdtempSync(join(tmpdir(), "shrincs-lambda-"));
  try {
    for (const name of findLambdas(opts.lambdasDir)) {
      const entry = join(opts.lambdasDir, name, "main.ts");
      const bundle = join(work, name, "index.mjs");
      mkdirSync(join(work, name), { recursive: true });
      // Build from the repo root so paths embedded in the bundle are relative and the output is reproducible.
      bunBuild(relative(opts.repoRoot, entry) || entry, bundle, opts.repoRoot, { target: "node", banner: ESM_REQUIRE_BANNER, external: opts.external });
      const zip = createZip([{ name: "index.mjs", data: readFileSync(bundle) }]);
      const zipPath = join(opts.outDir, `${name}.zip`);
      writeFileSync(zipPath, zip);
      const a: LambdaArtifact = {
        name,
        zip: `${name}.zip`,
        handler: "index.handler",
        runtime: "nodejs22.x",
        bytes: zip.length,
        sha256: sha256Hex(zip),
        base64_sha256: sha256B64(zip),
        required_env: readRequiredEnv(bundle, name),
      };
      functions.push(a);
      log(`lambda ${name}.zip  sha256=${a.sha256}  base64sha256=${a.base64_sha256}  bytes=${a.bytes}`);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  const manifest: LambdaManifest = { schema: "shrincs-lambda-manifest/1", version: opts.version, functions };
  writeFileSync(join(opts.outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  if (functions.length === 0) log(`no lambdas with main.ts under ${opts.lambdasDir}`);
  return manifest;
}
