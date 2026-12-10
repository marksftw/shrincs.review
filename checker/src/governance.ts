// `unverified: true` on maintainer/badge entries marks values awaiting owner confirmation (ADR 0006).
// Governance roster YAML (governance/*.yaml): maintainers, badge grants, tier overrides, conflicts register.
import { array, bool, checkControlChars, date, int, object, oneOf, opt, req, str, type VCtx } from "./fields.ts";
import { err, type Issue } from "./issues.ts";
import { TIERS, type GovernanceRoster } from "./model.ts";

const LOGIN = str;

const SPECS = {
  maintainers: object({ id: req(int(1)), login: req(LOGIN), since: req(date), reason: req(str), granted_by: req(str), unverified: opt(bool) }, { closed: true }),
  badges: object(
    { id: req(int(1)), login: req(LOGIN), path: req(int(1, 4)), reason: req(str), granted_by: req(str), date: req(date), revoked: opt(date), unverified: opt(bool) },
    { closed: true },
  ),
  tier_overrides: object(
    { id: req(int(1)), login: req(LOGIN), tier: req(oneOf(TIERS)), reason: req(str), by: req(str), date: req(date) },
    { closed: true },
  ),
  conflicts: object(
    { id: opt(int(1)), login: opt(LOGIN), name: opt(str), relationship: req(str), source: req(str), date: req(date) },
    { closed: true },
  ),
} as const;

export function validateGovernance(g: GovernanceRoster): Issue[] {
  const out: Issue[] = [];
  for (const [key, v] of Object.entries(SPECS) as [keyof GovernanceRoster, (typeof SPECS)[keyof typeof SPECS]][]) {
    const c: VCtx = { path: `governance/${key.replace("_", "-")}.yaml`, out };
    const list = g[key] as unknown;
    checkControlChars(list, c, key);
    array(v)(list, c, key);
    if (key === "conflicts" && Array.isArray(list)) {
      list.forEach((e: Record<string, unknown>, i) => {
        if (e && e.id === undefined && e.login === undefined && e.name === undefined) {
          out.push(err(c.path, "governance.conflict-party", `conflicts[${i}]: needs an id, login or name`));
        }
      });
    }
  }
  return out;
}
