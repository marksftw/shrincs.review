// Notification lint (REQ-1218): PR titles, bodies and commit messages must not create GitHub notifications or
// cross-repo backlinks toward upstream. These are errors (binding in shrincs-gate).
import { err, type Issue } from "./issues.ts";

/** Replace fenced code blocks and inline code spans with spaces, keeping line/column positions. */
export function maskCode(text: string): string {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  let out = text.replace(/^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\2[`~]*[ \t]*$|(?![\s\S]))/gm, blank);
  out = out.replace(/(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, blank);
  return out;
}

/** In DCO trailer lines the `<email>` part is allowed (REQ-1218). */
function maskTrailerEmails(text: string): string {
  return text.replace(/^(Signed-off-by:[^<\n]*)(<[^>\n]*>)/gim, (_m, a: string, b: string) => a + " ".repeat(b.length));
}

const MENTION = /(?<![\w@./\\+-])@([A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38})(?:\/[A-Za-z0-9_.-]+)?(?![\w@-])/g;
const CROSS_REF = /(?<![\w/.-])[A-Za-z0-9][\w.-]*\/[\w.-]+#\d+(?!\w)/g;

function lineOf(text: string, idx: number): number {
  let n = 1;
  for (let i = 0; i < idx; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

/**
 * Lint PR text. `where` names the field (e.g. "PR title", "commit 1"). `upstreamOrgs` comes from policy/content-lint.yaml.
 * Allowed: emails in Signed-off-by trailers, anything in code spans/fences, `owner/repo@<sha>`, commit-pinned blob URLs.
 */
export function lintNotifications(text: string, where: string, upstreamOrgs: string[]): Issue[] {
  const out: Issue[] = [];
  const masked = maskTrailerEmails(maskCode(text));
  // Strip URLs first so their paths are not mistaken for mentions or cross-refs; check upstream issue/PR URLs.
  const orgs = upstreamOrgs.map((o) => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const urlRe = /\bhttps?:\/\/[^\s<>)\]]+/gi;
  const upstreamRe = orgs ? new RegExp(`^https?://(?:www\\.)?github\\.com/(?:${orgs})/[^/\\s]+/(?:issues|pull)/\\S+`, "i") : null;
  let noUrls = masked;
  for (const m of masked.matchAll(urlRe)) {
    if (upstreamRe?.test(m[0])) {
      out.push(err(where, "notify.upstream-url", `line ${lineOf(masked, m.index)}: clickable upstream issue/PR URL ${m[0]} creates a backlink; put it in a code span`));
    }
    noUrls = noUrls.slice(0, m.index) + " ".repeat(m[0].length) + noUrls.slice(m.index + m[0].length);
  }
  for (const m of noUrls.matchAll(MENTION)) {
    out.push(err(where, "notify.mention", `line ${lineOf(noUrls, m.index)}: standalone mention ${m[0]} would notify someone; put it in a code span`));
  }
  for (const m of noUrls.matchAll(CROSS_REF)) {
    out.push(err(where, "notify.cross-ref", `line ${lineOf(noUrls, m.index)}: ${m[0]} autolinks an issue in another repository; put it in a code span`));
  }
  return out;
}
