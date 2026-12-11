// ADR 0016: follow-up tree-wide errors fail the PR even when they land on a path the PR did not change.
import { describe, expect, it } from "vitest";
import { keepTreeIssues } from "../hygiene/adapters.ts";
import type { Issue } from "../../../checker/src/issues.ts";

const i = (path: string, rule: string): Issue => ({ path, rule, message: "m", level: "error" });

describe("keepTreeIssues", () => {
  it("keeps changed-path issues and follow-up tree rules, drops other unrelated issues", () => {
    const issues = [
      i("findings/FND-000010/finding.md", "schema.required"),
      i("findings/FND-000002/finding.md", "schema.required"),
      i("findings/FND-000002/finding.md", "follow-up.rate-limit"),
      i("findings/FND-000001/finding.md", "follow-up.duplicate"),
      i("leads/LEAD-000003.md", "follow-up.promotes-unknown"),
    ];
    expect(keepTreeIssues(issues, ["findings/FND-000010/finding.md"]).map((x) => `${x.path} ${x.rule}`)).toEqual([
      "findings/FND-000010/finding.md schema.required",
      "findings/FND-000002/finding.md follow-up.rate-limit",
      "findings/FND-000001/finding.md follow-up.duplicate",
      "leads/LEAD-000003.md follow-up.promotes-unknown",
    ]);
  });
});
