// The auto-reviewer's prices are upper bounds: equal to policy/orchestrator.yaml and at or above the list price.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { LIST_PRICE_OPUS_5_5, PRICES } from "../auto-reviewer/main.ts";

const policy = parse(readFileSync(new URL("../../../policy/orchestrator.yaml", import.meta.url), "utf8")) as { prices_usd_per_mtok: Record<string, Record<string, number>> };

describe("auto-reviewer prices (ADR 0035)", () => {
  it("match policy/orchestrator.yaml", () => {
    for (const [k, v] of Object.entries(PRICES)) expect(policy.prices_usd_per_mtok[k], k).toEqual(v);
  });
  it("are at or above the Opus 5.5 list price", () => {
    const p = PRICES["bedrock:us.anthropic.claude-opus-5-5"]!;
    expect(p.input).toBeGreaterThanOrEqual(LIST_PRICE_OPUS_5_5.input);
    expect(p.output).toBeGreaterThanOrEqual(LIST_PRICE_OPUS_5_5.output);
    expect(p.cache_read).toBeGreaterThanOrEqual(LIST_PRICE_OPUS_5_5.cache_read);
    expect(p.cache_write).toBeGreaterThanOrEqual(p.input);
  });
});
