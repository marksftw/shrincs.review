import { expect, test } from "@playwright/test";

// Exact outcomes of the published rule (policy/quorum.yaml, checker/src/derive.ts) over the fixture records.
const cases: [string, string, string | null][] = [
  ["FND-000001", "accepted", "medium"],
  ["FND-000002", "refuted", null],
  ["FND-000003", "withdrawn", null],
  ["FND-000004", "in-review", null],
  ["FND-000005", "accepted", "informational"],
  ["FND-000006", "duplicate", null],
];

for (const [id, state, verified] of cases) {
  test(`${id} derives ${state}`, async ({ page }) => {
    await page.goto(`/findings/${id}/`);
    await expect(page.locator(`[data-state="${state}"]`).first()).toBeVisible();
    if (verified) await expect(page.locator(`[data-verified="${verified}"]`).first()).toBeVisible();
    else await expect(page.getByText(/UNVERIFIED CLAIM/).first()).toBeVisible();
  });
}

test("high claim with one supporting review is promoted on the homepage; refuted is not", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href*="FND-000004"]').first()).toBeVisible();
  await expect(page.locator('a[href*="FND-000002"]')).toHaveCount(0);
});
