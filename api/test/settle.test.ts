import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { all } from "../src/db.ts";
import { importRepo } from "../src/tasks.ts";
import { REAL_ROOT, makeEnv } from "./helpers.ts";

const CONTENT = resolve(REAL_ROOT, "tests", "fixtures", "content");

describe("ledger settlement from derived outcomes (REQ-901–903)", () => {
  it("posts finder and reviewer points for decided findings once, and is idempotent", () => {
    const env = makeEnv({ root: CONTENT });
    const rows = all<{ person: number; centipoints: number; event: string; subject: string }>(env.ctx.db, "SELECT person, centipoints, event, subject FROM ledger ORDER BY seq");
    const accepted = rows.filter((r) => r.subject === "FND-000001");
    const finder = accepted.filter((r) => r.event === "finding-accepted");
    expect(finder.length).toBe(2); // co-authors split the award
    expect(finder.reduce((a, r) => a + r.centipoints, 0)).toBe(1000);
    expect(accepted.filter((r) => r.event === "review-matched").length).toBe(3);
    const refuted = rows.filter((r) => r.subject === "FND-000002" && r.event === "finding-refuted");
    expect(refuted.length).toBe(1);
    expect(refuted[0]!.centipoints).toBeLessThan(0);
    // zero-sum on refutations: finder penalty + refuter payouts <= 0
    const sum2 = rows.filter((r) => r.subject === "FND-000002").reduce((a, r) => a + r.centipoints, 0);
    expect(sum2).toBeLessThanOrEqual(0);
    // nothing for undecided findings
    expect(rows.filter((r) => r.subject === "FND-000004")).toEqual([]);
    const again = importRepo(env.ctx, "req-2");
    expect(again.ledger_posted).toBe(0);
  });
});
