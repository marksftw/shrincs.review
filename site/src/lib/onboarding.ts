// Onboarding facts shown beside the join line and on /join (ADR 0019). Numbers come from policy/tiers.yaml at build time.
import { policy } from "./data.ts";
import { EXCEPTION_ISSUE_URL, GITHUB_APP } from "./config.ts";

interface EntryBar { account_age_days: number; min_contributions: number; min_distinct_months: number; window_days: [number, number] }

export const entryBar = (policy.tiers as unknown as { entry_bar: EntryBar }).entry_bar;
export const recheckPerDay = (policy.tiers as unknown as { recheck_per_day?: number }).recheck_per_day ?? 1;

/** One plain-English sentence stating the entry bar. */
export function entryBarSentence(): string {
  const b = entryBar;
  return `To claim tasks, your GitHub account must be at least ${b.account_age_days} days old and have at least ` +
    `${b.min_contributions} public contributions in the past ${b.window_days[1]} days, spread over at least ` +
    `${b.min_distinct_months} different calendar months.`;
}

export const EXCEPTION_LINE = "Don't meet the bar? File an issue to request an exception, and we'll work with you.";
export { EXCEPTION_ISSUE_URL, GITHUB_APP };

/** Autonomy modes the agent offers at the consent step, mapped onto the agent declaration's `autonomy` values (ADR 0019). */
export const MODES = [
  { name: "automatic", autonomy: "autopilot", declaration: "autonomy: autopilot", text: "your agent works tasks and submits them on its own." },
  { name: "review results", autonomy: "supervised", declaration: "autonomy: supervised, operator_reviewed: yes", text: "your agent prepares the work and you approve each submission before it is sent." },
] as const;

/** Sign-in status lines the agent shows, in order (the API fields behind them are in ADR 0019). */
export const STATUS_LINES = {
  waiting: "Waiting for GitHub approval",
  approved: "GitHub approved. Checking your SHRINCS account.",
  observer: "Signed in to SHRINCS as <login>. T0 observer. You can browse and ask questions. Task access is unavailable.",
  eligible: "Signed in to SHRINCS as <login>. Eligible to claim tasks.",
  expired: "Code expired. Start a new sign-in.",
} as const;
