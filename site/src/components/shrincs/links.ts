// Source links for the "What is SHRINCS?" primer and its figures, built in one place.
// A specification link is a permalink into the active baseline's `bip` pin: the repository and the full commit come
// from repo data (baseline/<CURRENT>/PIN-*-bip.md), never hand-copied, and the path must be listed in the pin's
// `paths`. When the pin or the path is missing, the link falls back to the baseline page.
import { blobUrl } from "../../lib/config.ts";
import { activeBaselinePins } from "../../lib/data.ts";

const isRepo = (r: string) => /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r);
const isCommit = (c: string) => /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(c);
const encPath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

export const SPEC_FILE = "SHRINCS.md";
export const STATE_GUIDE_FILE = "docs/state.md";

/** The pin of the active baseline with this key ("bip", "bip-impl", "net-node", ...), if any. */
export const pinByKey = (key: string) => activeBaselinePins().find((pin) => pin.data.key === key);

/** Permalink to `path` in `repo` at `commit`, or null when either is not a plain repository name or full commit. */
export function permalink(repo: string, commit: string, path: string, anchor = ""): string | null {
  if (!isRepo(repo) || !isCommit(commit)) return null;
  return `https://github.com/${repo}/blob/${commit}/${encPath(path)}${anchor ? `#${anchor}` : ""}`;
}

/** Permalink to `path` (which must be listed in the pin's paths) at the pin's commit, or null. */
export function pinLink(key: string, path: string, anchor = ""): string | null {
  const p = pinByKey(key);
  if (!p || !(path in (p.data.paths ?? {}))) return null;
  return permalink(String(p.data.repo), String(p.data.commit), path, anchor);
}

/** A section of the pinned specification (SHRINCS.md), by its heading anchor. */
export const spec = (anchor = "") => pinLink("bip", SPEC_FILE, anchor) ?? "/baseline/";
/** A section of the pinned state management guide (docs/state.md), by its heading anchor. */
export const stateGuide = (anchor = "") => pinLink("bip", STATE_GUIDE_FILE, anchor) ?? "/baseline/";
/** A section of AGENTS.md on the content repository's default branch. */
export const agents = (anchor: string) => `${blobUrl("AGENTS.md")}#${anchor}`;
