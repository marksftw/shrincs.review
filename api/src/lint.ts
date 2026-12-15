// REQ-576 content lint for lease notes. Delegates to the checker's lint so the API, CI and the local checker
// apply one rule set (REQ-565). Control/bidi characters are rejected (notes are stored as data, not front matter,
// but the protocol forbids them in any submitted text).
import { FORBIDDEN_CHARS, lintContent, type Policy } from "@shrincs/checker";

export interface LintResult {
  reject: string | null;
  flags: string[];
}

export function lintText(policy: Policy, text: string): LintResult {
  if (FORBIDDEN_CHARS.test(text)) return { reject: "control-or-bidi-characters", flags: ["control-chars"] };
  const flags = [...new Set(lintContent(text, "note", policy.contentLint).map((i) => i.rule))];
  return { reject: null, flags };
}
