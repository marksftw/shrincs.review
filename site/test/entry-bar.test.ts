// The entry-bar sentence on / and /join/ states only the requirements in force (ADR 0019, owner decision 2026-12-12).
import { describe, expect, it } from "vitest";
import { loadPolicy } from "@shrincs/checker";
import { resolve } from "node:path";
import { entryBarText, type EntryBar } from "../src/lib/entry-bar.ts";

describe("entry-bar sentence", () => {
  it("the policy in force (tiers-3) is account age only", () => {
    const bar = loadPolicy(resolve(import.meta.dirname, "..", "..")).tiers.entry_bar as EntryBar;
    expect(entryBarText(bar)).toBe("To claim tasks, your GitHub account must be at least 90 days old.");
  });

  it("leaves out requirements that are 0 or absent, never printing a zero", () => {
    for (const bar of [
      { account_age_days: 90 },
      { account_age_days: 90, min_contributions: 0, min_distinct_months: 0, window_days: [60, 365] },
    ] as EntryBar[]) {
      const s = entryBarText(bar);
      expect(s).toBe("To claim tasks, your GitHub account must be at least 90 days old.");
      expect(s).not.toMatch(/\b0\b|contribution|month/);
    }
    expect(entryBarText({})).toBe("Any GitHub account can claim tasks.");
    expect(entryBarText({ account_age_days: 1 })).toBe("To claim tasks, your GitHub account must be at least 1 day old.");
  });

  it("still states contribution requirements when a policy puts them in force", () => {
    expect(entryBarText({ account_age_days: 90, min_contributions: 5, min_distinct_months: 2, window_days: [60, 365] })).toBe(
      "To claim tasks, your GitHub account must be at least 90 days old and have at least 5 public contributions in the past 365 days, spread over at least 2 different calendar months.",
    );
    expect(entryBarText({ min_contributions: 1 })).toBe("To claim tasks, your GitHub account must have at least 1 public contribution.");
  });
});
