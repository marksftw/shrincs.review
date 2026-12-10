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
  /** `REQUIRED_ENV` exported by main.ts, or null when it could not be read. */
  required_env: string[] | null;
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

/** Import the bundle under node with an empty environment and read REQUIRED_ENV; null on any failure. */
function readRequiredEnv(bundle: string): string[] | null {
  const code = `import(${JSON.stringify(bundle)}).then((m) => { const r = m.REQUIRED_ENV; process.stdout.write(JSON.stringify(Array.isArray(r) ? r : null)); }, () => process.stdout.write("null"));`;
  const r = spawnSync("node", ["--input-type=module", "-e", code], { encoding: "utf8", timeout: 15_000, env: { PATH: process.env.PATH ?? "" } });
  try {
    const v = JSON.parse(r.stdout || "null") as unknown;
    return Array.isArray(v) && v.every((x) => typeof x === "string") ? v : null;
  } catch {
    return null;
  }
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
        required_env: readRequiredEnv(bundle),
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
