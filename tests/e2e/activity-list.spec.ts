// The activity table (components/ActivityList.astro) on /board/, /activity/ and its per-type pages: a table on a wide
// screen, and on a phone one short entry per event with every column readable and nothing to drag sideways.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = ["/board/", "/activity/", "/activity/findings/"];

for (const route of ROUTES) {
  test(`${route} at 390px: every column of an event is on screen, and the table stays a table`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    const table = page.locator("table[data-activity-table]");
    await expect(table).toHaveAttribute("role", "table");
    // Nothing scrolls sideways: not the page, and not the table inside its box.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(await page.locator(".table-scroll:has(> table[data-activity-table])").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    // The roles are written out, because CSS changes the display of the table's parts here.
    expect(await table.locator("tr").evaluateAll((trs) => trs.every((tr) => tr.getAttribute("role") === "row"))).toBe(true);
    expect(await table.locator("thead th").evaluateAll((ths) => ths.map((th) => `${th.getAttribute("role")}:${th.textContent}`))).toEqual(["columnheader:Time", "columnheader:Actor", "columnheader:Action", "columnheader:Object", "columnheader:Detail"]);
    expect(await table.locator("tbody td").evaluateAll((tds) => tds.every((td) => td.getAttribute("role") === "cell"))).toBe(true);
    // The header row is kept for screen readers, off screen.
    expect((await table.locator("thead").boundingBox())!.width).toBeLessThanOrEqual(1);
    // Every piece of text of every event lies inside the 350px column.
    const rows = await table.locator("tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll("td")].map((td) => {
      const range = document.createRange();
      range.selectNodeContents(td);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      const [top, bottom] = [Math.min(...rects.map((r) => r.top)), Math.max(...rects.map((r) => r.bottom))];
      return { text: (td.textContent ?? "").trim(), left: Math.min(...rects.map((r) => r.left)), right: Math.max(...rects.map((r) => r.right)), mid: (top + bottom) / 2 };
    })));
    expect(rows.length).toBeGreaterThan(0);
    for (const cells of rows) {
      expect(cells).toHaveLength(5);
      for (const c of cells.filter((x) => x.text !== "")) {
        expect(c.left, c.text).toBeGreaterThanOrEqual(19.5);
        expect(c.right, c.text).toBeLessThanOrEqual(370.5);
      }
      const [time, actor, action, object] = cells as [typeof cells[0], typeof cells[0], typeof cells[0], typeof cells[0]];
      // The time and the actor share the first line, the actor at the right edge; then the action; then the object.
      expect(Math.abs(time.mid - actor.mid)).toBeLessThan(6);
      expect(actor.right).toBeGreaterThan(360);
      expect(action.mid).toBeGreaterThan(time.mid + 12);
      expect(object.mid).toBeGreaterThan(action.mid + 12);
    }
    // Links in an entry are 44px targets.
    for (const box of await table.locator("tbody tr").first().locator("a").evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
  });
}

test("/activity/ at 1440px is an ordinary table with its header row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/activity/");
  const table = page.locator("table[data-activity-table]");
  await expect(table.locator("thead th").first()).toBeVisible();
  expect(await table.locator("tbody tr").first().evaluate((tr) => getComputedStyle(tr).display)).toBe("table-row");
  expect(await table.locator("tbody td").first().evaluate((td) => getComputedStyle(td).display)).toBe("table-cell");
});

test("/activity/ at 390px passes the accessibility scan in both themes", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "the theme is set from storage by a script");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const theme of ["dark", "light"]) {
    await page.addInitScript((t) => localStorage.setItem("shrincs-theme", t), theme);
    await page.goto("/activity/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  }
});
