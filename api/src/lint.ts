// Minimal synchronous REQ-576 content lint for lease notes, using policy/content-lint.yaml.
// The checker package owns the full lint; this local check only needs the policy file (seam noted in api/README.md).
import { FORBIDDEN_CHARS, type Policy } from "@shrincs/checker";

export interface LintResult {
  reject: string | null;
  flags: string[];
}

function toRegex(p: string): RegExp | null {
  let src = p;
  let flags = "";
  if (src.startsWith("(?i)")) {
    src = src.slice(4);
    flags = "i";
  }
  try {
    return new RegExp(src, flags);
  } catch {
    return null;
  }
}

export function lintText(policy: Policy, text: string): LintResult {
  const flags: string[] = [];
  if (FORBIDDEN_CHARS.test(text)) return { reject: "control-or-bidi-characters", flags: ["control-chars"] };
  const cl = policy.contentLint;
  if ((cl.imperative_patterns ?? []).some((p) => toRegex(p)?.test(text))) flags.push("agent-imperative");
  const blob = new RegExp(`[A-Za-z0-9+/=_-]{${cl.max_encoded_blob_chars ?? 200},}`);
  if (blob.test(text)) flags.push("encoded-blob");
  if (/<!--[\s\S]*?-->/.test(text)) flags.push("hidden-html-comment");
  const hosts = new Set((cl.allowed_hosts ?? []).map((h) => h.toLowerCase()));
  for (const m of text.matchAll(/\bhttps?:\/\/([^\s/:?#)>\]]+)/gi)) {
    const host = (m[1] ?? "").toLowerCase();
    if (!hosts.has(host)) {
      flags.push("link-off-allowlist");
      break;
    }
  }
  return { reject: null, flags };
}
