import { FINDING_STATES, FINDING_TYPES, SEVERITIES } from "@shrincs/checker";
import { findings, loginOf, type FindingRow } from "./data.ts";

export const FACETS = {
  type: { label: "Type", values: () => [...FINDING_TYPES] as string[], match: (f: FindingRow, v: string) => f.finding_type === v },
  state: { label: "State", values: () => [...FINDING_STATES] as string[], match: (f: FindingRow, v: string) => f.state === v },
  claimed: { label: "Claimed severity", values: () => [...SEVERITIES] as string[], match: (f: FindingRow, v: string) => f.claimed === v },
  verified: {
    label: "Verified severity",
    values: () => [...SEVERITIES, "unverified"] as string[],
    match: (f: FindingRow, v: string) => (v === "unverified" ? f.verified === null : f.verified === v),
  },
  target: {
    label: "Target",
    values: () => [...new Set(findings.flatMap((f) => f.targets))].sort(),
    match: (f: FindingRow, v: string) => f.targets.includes(v),
  },
  finder: {
    label: "Finder",
    values: () => [...new Set(findings.map((f) => f.authors[0]).filter((x): x is number => x !== undefined).map(loginOf))].sort(),
    match: (f: FindingRow, v: string) => f.authors[0] !== undefined && loginOf(f.authors[0]) === v,
  },
} as const;
export type FacetKey = keyof typeof FACETS;
