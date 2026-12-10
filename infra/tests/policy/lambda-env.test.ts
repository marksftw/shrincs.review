// Every key in each infra/lambdas/<name> REQUIRED_ENV is set by the HCL for that function (AWS_REGION excepted:
// Lambda reserves and sets it). Catches renames on either side.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { INFRA, read, resources, stripComments } from "./hcl.ts";

const LAMBDAS = join(INFRA, "lambdas");

function requiredEnv(name: string): string[] {
  const src = readFileSync(join(LAMBDAS, name, name === "orchestrator" ? "config.ts" : "main.ts"), "utf8");
  const m = /export const REQUIRED_ENV\s*=\s*\[([\s\S]*?)\]/.exec(src);
  if (!m) throw new Error(`no REQUIRED_ENV in ${name}`);
  return [...(m[1] ?? "").matchAll(/"([A-Z][A-Z0-9_]*)"/g)].map((x) => x[1] ?? "");
}

const hcl = (path: string): string => stripComments(read(join(INFRA, path)));
const fnBody = (path: string, name: string): string => {
  const b = resources(hcl(path), "aws_lambda_function").find((r) => r.name === name);
  if (!b) throw new Error(`missing aws_lambda_function.${name} in ${path}`);
  return b.body;
};
/** The `<name> = { ... }` entry of a local map (balanced braces). */
function entry(text: string, local: string, name: string): string {
  const start = new RegExp(`\\n\\s{2}${local} = \\{`).exec(text);
  if (!start) throw new Error(`no local ${local}`);
  const key = new RegExp(`\\n\\s+(?:"${name}"|${name})\\s+= \\{`, "g");
  key.lastIndex = start.index;
  const m = key.exec(text);
  if (!m) throw new Error(`no ${local}[${name}]`);
  let depth = 1;
  let i = key.lastIndex;
  for (; i < text.length && depth > 0; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") depth--;
  }
  return text.slice(key.lastIndex, i - 1);
}

const GAB = "modules/github-app-broker/main.tf";
const RF = "modules/runner-fleet/main.tf";
const caps = (): string => /\n\s{2}caps = \{[\s\S]*?\n\s{2}\}/.exec(hcl(RF))?.[0] ?? "";
const sources: Record<string, () => string> = {
  broker: () => fnBody(GAB, "broker"),
  "webhook-ingest": () => fnBody(GAB, "fn") + entry(hcl(GAB), "fn_env", "webhook-ingest"),
  hygiene: () => fnBody(GAB, "fn") + entry(hcl(GAB), "fn_env", "hygiene"),
  "merge-queue": () => fnBody(GAB, "fn") + entry(hcl(GAB), "fn_env", "merge-queue"),
  reconciler: () => fnBody(GAB, "fn") + entry(hcl(GAB), "fn_env", "reconciler"),
  sweeper: () => fnBody(GAB, "fn") + entry(hcl(GAB), "fn_env", "sweeper"),
  dispatcher: () => fnBody(RF, "fn") + caps() + entry(hcl(RF), "fn_env", "dispatcher"),
  "result-collector": () => fnBody(RF, "fn") + caps() + entry(hcl(RF), "fn_env", "result-collector"),
  reaper: () => fnBody(RF, "fn") + caps() + entry(hcl(RF), "fn_env", "reaper"),
  orchestrator: () => fnBody("modules/orchestrator/main.tf", "orchestrator"),
  "site-deployer": () => fnBody("modules/web-host/main.tf", "deployer"),
  "mail-forwarder": () => fnBody("envs/mail/main.tf", "forwarder"),
};

describe("Lambda environment matches each REQUIRED_ENV", () => {
  for (const [name, body] of Object.entries(sources)) {
    it(name, () => {
      const text = body();
      for (const k of requiredEnv(name)) {
        if (k === "AWS_REGION") continue;
        expect(text, `${name}: ${k}`).toMatch(new RegExp(`(^|[\\s{,])${k}\\s+=`));
      }
      expect(text, `${name}: AWS_REGION is reserved`).not.toMatch(/(^|[\s{,])AWS_REGION\s+=/);
    });
  }
  it("covers every infra/lambdas/<name>/main.ts", () => {
    const dirs = readdirSync(LAMBDAS).filter((n) => existsSync(join(LAMBDAS, n, "main.ts")));
    expect(dirs.length).toBeGreaterThan(10);
    for (const d of dirs) expect(Object.keys(sources), d).toContain(d);
  });
});
