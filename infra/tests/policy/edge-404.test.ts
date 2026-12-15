// Unknown site paths return the site's 404 page with status 404 (ADR 5072), without touching the Task API's error
// bodies or the artifacts host. Root cause of the staging report: no 404 handling at all, the viewer function maps
// /nope-404 to /nope-404/index.html, and OAC without s3:ListBucket makes S3 answer 403 AccessDenied XML.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { INFRA, read, resources, stripComments } from "./hcl.ts";

const web = stripComments(read(join(INFRA, "modules/web-host/main.tf")));
const one = (type: string, name: string): string => {
  const b = resources(web, type).find((r) => r.name === name);
  if (!b) throw new Error(`missing ${type}.${name}`);
  return b.body;
};
/** Nested `<name> { ... }` blocks inside a resource body. */
function nested(body: string, name: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`(^|\\n)\\s*${name}\\s*\\{`, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    let depth = 1;
    let i = re.lastIndex;
    for (; i < body.length && depth > 0; i++) {
      if (body[i] === "{") depth++;
      else if (body[i] === "}") depth--;
    }
    out.push(body.slice(re.lastIndex, i - 1));
  }
  return out;
}

describe("site 404 handling (ADR 5072)", () => {
  const site = one("aws_cloudfront_distribution", "site");
  const artifacts = one("aws_cloudfront_distribution", "artifacts");

  it("uses no distribution-wide custom_error_response (it would rewrite the API's 403/404 JSON bodies)", () => {
    expect(site).not.toMatch(/custom_error_response/);
    expect(artifacts).not.toMatch(/custom_error_response/);
  });

  it("attaches edge-not-found as origin-response to the default (S3 site) behaviour only", () => {
    const def = nested(site, "default_cache_behavior");
    expect(def).toHaveLength(1);
    expect(def[0]).toMatch(/target_origin_id\s*=\s*"site"/);
    const assoc = nested(def[0] as string, "lambda_function_association");
    expect(assoc).toHaveLength(1);
    expect(assoc[0]).toMatch(/event_type\s*=\s*"origin-response"/);
    expect(assoc[0]).toMatch(/lambda_arn\s*=\s*aws_lambda_function\.edge_not_found\.qualified_arn/);
    expect(assoc[0]).toMatch(/include_body\s*=\s*false/);
    // API paths, /findings/FND-* (origin group to the API) and /data/* keep their origin responses untouched.
    const ordered = [...nested(site, "ordered_cache_behavior"), ...nested(site, "content")];
    expect(ordered.length).toBeGreaterThanOrEqual(4);
    for (const b of ordered) expect(b).not.toMatch(/lambda_function_association/);
    expect(artifacts).not.toMatch(/lambda_function_association/);
  });

  it("the edge role reads only site/404.html and writes only its own edge log groups", () => {
    const pol = /data "aws_iam_policy_document" "edge_not_found" \{([\s\S]*?)\n\}/.exec(web)?.[1] ?? "";
    expect(pol).toMatch(/actions\s*=\s*\["s3:GetObject"\]/);
    expect(pol).toMatch(/resources\s*=\s*\["\$\{aws_s3_bucket\.site\.arn\}\/site\/404\.html"\]/);
    expect(pol).toMatch(/log-group:\/aws\/lambda\/us-east-1\.\$\{local\.edge_nf_fn\}:\*/);
    expect(pol.match(/actions/g)).toHaveLength(2);
    const assume = /data "aws_iam_policy_document" "edge_assume" \{([\s\S]*?)\n\}/.exec(web)?.[1] ?? "";
    expect(assume).toContain("edgelambda.amazonaws.com");
  });

  it("the function and the 404 page exist; the zip is in the root module's pre-apply check", () => {
    expect(existsSync(join(INFRA, "lambdas/edge-not-found/main.ts"))).toBe(true);
    expect(existsSync(join(INFRA, "../site/src/pages/404.astro"))).toBe(true);
    expect(read(join(INFRA, "envs/prod/main.tf"))).toMatch(/lambda_zips_present[\s\S]*"edge-not-found"/);
    expect(one("aws_lambda_function", "edge_not_found")).toMatch(/precondition \{[\s\S]*us-east-1/);
  });
});
