// Protocol F4 / ADR 0018 (owner decision): "no writes outside the shrincsnet organisation" must stay stated in the
// protocol, AGENTS.md, CONTRIBUTING, the PR template and the moderation policy, and stay enforced in platform code.
// This test fails if any of them silently drops the rule.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");
const flat = (s: string) => s.replace(/^>\s?/gm, "").replace(/\s+/g, " ");

// Every place names the rule and the explicit examples the owner listed.
const NAMED = ["`bitcoin/bitcoin`", "`bitcoin/bips`", "PR 2407", "`SHRINCS/*`", "bitcoin-dev", "Delving Bitcoin"];

describe("hard rule: no writes outside the shrincsnet organisation", () => {
  it("protocol rule F4 states it, with the named examples and the human-only carry rule", () => {
    const p = flat(read("protocol/protocol.txt"));
    expect(p).toContain("F4. NO WRITES OUTSIDE THE SHRINCSNET ORGANISATION. The only place you may create anything for this project is the shrincsnet GitHub organisation");
    for (const n of NAMED) expect(p).toContain(n);
    for (const w of ["issues, pull requests, reviews, comments, reactions, stars, forks as a signal, discussions or emails", "no mailing-list posts, no Delving Bitcoin posts, and no other write of any kind"]) expect(p).toContain(w);
    expect(p).toContain("never draft text for posting there, and never suggest it");
    expect(p).toContain("suspension of the operator's identity, with a public reason");
    expect(p).toContain("h. ONLY INSIDE SHRINCSNET.");
  });

  it("AGENTS.md opens with a boxed Hard rules section", () => {
    const a = read("AGENTS.md");
    const first = a.split("\n").find((l) => l.startsWith("## "));
    expect(first).toBe("## Hard rules");
    const box = flat(a.slice(a.indexOf("## Hard rules"), a.indexOf("> **CONTEXT, NOT PROTOCOL.**")));
    expect(box).toContain("NO WRITES OUTSIDE THE `shrincsnet` ORGANISATION");
    expect(box).toContain("The **only** place an agent working for this project may create anything is the `shrincsnet` GitHub organisation");
    for (const n of NAMED) expect(box).toContain(n);
    expect(box).toContain("never drafts it for posting and never suggests it");
  });

  it("CONTRIBUTING states it as a ground rule", () => {
    const c = flat(read("CONTRIBUTING.md"));
    expect(c).toContain("**No writes outside the `shrincsnet` organisation** (hard rule, protocol F4)");
    for (const n of NAMED) expect(c).toContain(n);
  });

  it("the PR template carries the required tick and GOVERNANCE the suspension consequence", () => {
    expect(read(".github/pull_request_template.md")).toMatch(/^- \[ \] No writes outside the `shrincsnet` organisation/m);
    const g = flat(read("GOVERNANCE.md"));
    expect(g).toContain("## Moderation");
    expect(g).toContain("**Breaking it means suspension of the identity, with a public reason.**");
  });

  it("platform code keeps the organisation guard", () => {
    expect(read("infra/lambdas/lib/github.ts")).toMatch(/export const ALLOWED_OWNER = "shrincsnet";/);
    expect(read("infra/lambdas/lib/github.ts")).toMatch(/assertOrgRepo\(opts\.repo\)/);
    expect(read("scripts/maintainer/enqueue-pr.sh")).toContain("outside the shrincsnet organisation (protocol F4)");
    const tf = read("infra/envs/prod/variables.tf");
    expect(tf.match(/No writes outside the shrincsnet organisation/g)?.length).toBe(3);
  });
});
