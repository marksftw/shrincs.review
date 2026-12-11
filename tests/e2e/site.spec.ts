import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "yaml";
import { expect, test } from "@playwright/test";

// Runs against the site built from tests/fixtures/content + tests/fixtures/api-snapshot.json (scripts/e2e-build.sh).
// Assertions never depend on the outcome rule's exact results (that rule lives in the checker).

const ROUTES = [
  "/", "/join/", "/findings/", "/findings/FND-000001/", "/findings/FND-000090/", "/findings/state/intake/", "/findings/type/sec/",
  "/findings/claimed/high/", "/findings/verified/unverified/", "/findings/finder/erin-fixture/", "/questions/", "/questions/QST-000001/",
  "/leads/", "/leads/LEAD-000001/", "/node/SPC-state-management/", "/node/CON-merkle-tree/", "/node/TASK-000001/", "/node/REV-000001/",
  "/node/PIN-R0-bip/", "/board/", "/board/kind/area-review/", "/board/track/engineering/", "/activity/", "/activity/findings/",
  "/leaderboards/", "/leaderboards/reviews/30d/", "/leaderboards/reviewers/all/", "/people/", "/people/alice-fixture/", "/graveyard/",
  "/baseline/", "/status/", "/audit/", "/orchestrator/", "/about/", "/about/independence/", "/about/governance/", "/about/licenses/",
  "/data/", "/learn/",
];

for (const route of ROUTES) {
  test(`route ${route} renders with one h1`, async ({ page }) => {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main#main")).toHaveCount(1);
    await expect(page.locator("a.skip-link")).toHaveAttribute("href", "#main");
  });
}

test("unknown route gives the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
});

test("homepage has exactly one short join line naming the same-origin protocol URL", async ({ page }) => {
  await page.goto("/");
  const line = page.locator("[data-join-line]");
  await expect(line).toHaveCount(1);
  await expect(line).toHaveText("Get https://shrincs.review/protocol.txt and tell me the next steps.");
  // Integrity stays discoverable next to the line: hash, tagged original and how to check the signature.
  const integrity = page.locator("[data-join-integrity]");
  await expect(integrity).toContainText(/SHA-256 [0-9a-f]{64}/);
  await expect(integrity.locator("a[href='https://github.com/shrincsnet/shrincs.review/blob/protocol-v0.1.0/protocol/protocol.txt']")).toHaveCount(1);
  await expect(integrity.locator("a[href='/join/#proto']")).toHaveCount(1);
  await expect(page.getByText("A free, non-commercial public-good resource; editorially independent")).toBeVisible();
});

test("/join: short consent first, then sign-in and eligibility, then setup; enforced rules; no unverified signature claim", async ({ page }) => {
  await page.goto("/join/");
  const main = page.locator("main");
  // ADR 0019: one short consent question, no disclosure conversation.
  const consent = page.locator("section[aria-labelledby='consent']");
  await expect(consent).toContainText("open, public, agent-assisted security review of SHRINCS");
  await expect(consent).toContainText("public under your GitHub name");
  await expect(consent).toContainText("you pay for your own agent");
  await expect(consent.locator("[data-mode='autopilot']")).toContainText("automatic");
  await expect(consent.locator("[data-mode='supervised']")).toContainText("review results");
  for (const s of ["consent", "signin", "setup", "bar"]) await expect(page.locator(`section[aria-labelledby="${s}"]`)).not.toContainText(/employer|funder|author ties|conflict disclosure/i);
  // Order: consent, sign-in, setup.
  const ids = await main.locator("h2[id]").evaluateAll((hs) => hs.map((h) => h.id));
  expect(ids.indexOf("consent")).toBeLessThan(ids.indexOf("signin"));
  expect(ids.indexOf("signin")).toBeLessThan(ids.indexOf("setup"));
  const handoff = page.locator("[data-handoff]");
  await expect(handoff).toContainText("HTTPS access to shrincs.review");
  await expect(handoff).toContainText("Approval happens in your browser");
  await expect(handoff).toContainText("same agent chat");
  await expect(handoff).toContainText("code expires");
  await expect(page.locator("[data-github-app]")).toHaveText("shrincs-review-login");
  const lines = page.locator("[data-status-lines]");
  for (const t of [
    "Waiting for GitHub approval",
    "GitHub approved. Checking your SHRINCS account.",
    "Signed in to SHRINCS as <login>. T0 observer. You can browse and ask questions. Task access is unavailable.",
    "Signed in to SHRINCS as <login>. Eligible to claim tasks.",
    "Code expired. Start a new sign-in.",
  ]) await expect(lines).toContainText(t);
  await expect(page.locator("section[aria-labelledby='setup']")).toContainText("Only once SHRINCS says you are eligible");
  const rules = page.locator("section[aria-labelledby='rules']");
  for (const t of ["Signed-off-by", "MIT", "Agent declaration", "How to stop"]) await expect(rules).toContainText(t);
  // The fixture snapshot's key is not a real key, so nothing can verify: the page must say so.
  await expect(page.locator("[data-protocol-signature]")).toContainText("none that verifies for version 0.1.0");
  await expect(page.locator("#proto")).toBeVisible();
  await expect(main).toContainText("git tag -v protocol-v0.1.0");
});

test("eligibility sits beside the join line, numbers from policy/tiers.yaml, with both paths and the exception link", async ({ page }) => {
  const bar = parse(readFileSync(resolve(process.cwd(), "policy", "tiers.yaml"), "utf8")).entry_bar as { account_age_days: number; min_contributions: number; min_distinct_months: number; window_days: number[] };
  const exceptionUrl = "https://github.com/shrincsnet/shrincs.review/issues/new?template=eligibility-exception.yml";
  for (const route of ["/", "/join/"]) {
    await page.goto(route);
    const el = page.locator("[data-join] [data-eligibility]");
    await expect(el).toHaveCount(1);
    await expect(el).toContainText(`at least ${bar.account_age_days} days old`);
    await expect(el).toContainText(`at least ${bar.min_contributions} public contributions in the past ${bar.window_days[1]} days`);
    await expect(el).toContainText(`at least ${bar.min_distinct_months} different calendar months`);
    await expect(el).toContainText("can browse and ask questions, but can't claim tasks");
    await expect(el.locator("a[data-path='browse']")).toHaveAttribute("href", "/questions/");
    await expect(el.locator("a[data-path='browse']")).toHaveText("Browse and ask questions");
    await expect(el.locator("a[data-path='agent']")).toHaveText("Set up an agent");
    const ex = el.locator("[data-exception-line] a");
    await expect(ex).toHaveText("Don't meet the bar? File an issue to request an exception, and we'll work with you.");
    await expect(ex).toHaveAttribute("href", exceptionUrl);
  }
  await page.goto("/join/");
  await expect(page.locator("#bar")).toBeVisible();
  await expect(page.locator("section[aria-labelledby='bar'] [data-exception-line] a").first()).toHaveAttribute("href", exceptionUrl);
  await page.goto("/");
  await expect(page.locator("[data-step='1']")).toContainText("automatic");
  await expect(page.locator("[data-step='2'] [data-outcome='eligible']")).toContainText("Eligible");
  await expect(page.locator("[data-step='2'] [data-outcome='observer']")).toContainText("T0 observer");
  for (const sel of ["[data-join]", "section[aria-labelledby='steps']"]) await expect(page.locator(sel)).not.toContainText(/employer|funder/i);
  await page.goto("/questions/");
  await expect(page.locator("[data-observer-note] a[href='" + exceptionUrl + "']")).toHaveCount(1);
});

test("person pages: no employer/funder rows; an active exception shows as tier by exception", async ({ page }) => {
  await page.goto("/people/erin-fixture/");
  const facts = page.locator("[data-person-facts]");
  await expect(facts).not.toContainText(/Employers|Funders|Ties to SHRINCS authors/);
  await expect(facts.locator("[data-tier-exception]")).toContainText("tier by exception");
  await expect(facts.locator("[data-tier-exception] a")).toHaveAttribute("href", "https://github.com/shrincsnet/shrincs.review/issues/42");
  await page.goto("/people/alice-fixture/");
  await expect(page.locator("[data-tier-exception]")).toHaveCount(0);
});

test("copy button is progressive enhancement", async ({ page, context, javaScriptEnabled }) => {
  await page.goto("/");
  const btn = page.locator("button[data-copy-target='join-line']");
  if (!javaScriptEnabled) {
    await expect(btn).toBeHidden();
    await expect(page.locator("[data-join-line]")).toBeVisible();
    return;
  }
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await expect(btn).toBeVisible();
  await btn.click();
  await expect(page.locator("#join-copy-status")).toHaveText("Copied to clipboard.");
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toBe("Get https://shrincs.review/protocol.txt and tell me the next steps.");
});

test("intake items never appear on the homepage but do on /findings, /activity and their own page", async ({ page }) => {
  await page.goto("/");
  expect(await page.content()).not.toContain("FND-000090");
  await page.goto("/findings/");
  await expect(page.locator("a[href='/findings/FND-000090/']")).toHaveCount(1);
  await page.goto("/activity/");
  await expect(page.locator("[data-activity='FND-000090']").first()).toBeVisible();
  await page.goto("/findings/FND-000090/");
  await expect(page.locator("meta[name='robots']")).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator("[data-intake]")).toBeVisible();
  await expect(page.locator(".unverified").first()).toHaveText("[UNVERIFIED CLAIM]");
});

test("finding page shows claimed and verified severity labels, state, credit and reviews", async ({ page }) => {
  await page.goto("/findings/FND-000004/");
  const labels = page.locator("[data-finding-labels]");
  await expect(labels.locator("[data-claimed]")).toContainText("claimed: high");
  await expect(labels.locator(".sev-verified, .sev-none")).toHaveCount(1);
  await expect(labels.locator("[data-state]")).toHaveCount(1);
  if ((await labels.locator(".sev-verified").count()) === 0) await expect(labels.locator(".unverified")).toHaveText("[UNVERIFIED CLAIM]");
  await expect(page.locator("[data-credit] a[data-person]").first()).toBeVisible();
  await expect(page.locator("[data-credit] [data-agent]")).toContainText("agent");
  await expect(page.locator("[data-review]")).toHaveCount(1);
  await expect(page.locator("[data-review] [data-agent]")).toHaveCount(1);
  await expect(page.locator("[data-quorum]")).toBeVisible();
});

test("noindex exactly on intake, intake-rejected, withdrawn and refuted findings", async ({ page }) => {
  await page.goto("/findings/");
  const ids = await page.locator("#findings-table tbody tr td:first-child a").allTextContents();
  expect(ids.length).toBeGreaterThanOrEqual(8);
  for (const id of ids) {
    await page.goto(`/findings/${id}/`);
    const state = await page.locator("[data-finding-labels] [data-state]").getAttribute("data-state");
    const robots = page.locator("meta[name='robots']");
    if (["intake", "intake-rejected", "withdrawn", "refuted"].includes(String(state))) await expect(robots).toHaveAttribute("content", "noindex, nofollow");
    else await expect(robots).toHaveCount(0);
  }
  await page.goto("/findings/FND-000003/");
  await expect(page.locator("meta[name='robots']")).toHaveAttribute("content", "noindex, nofollow");
});

test("XSS fixture renders inert", async ({ page }) => {
  const dialogs: string[] = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); void d.dismiss(); });
  await page.goto("/findings/FND-000005/");
  const html = await page.content();
  expect(html).not.toMatch(/<script[^>]*>\s*alert/);
  expect(html).not.toContain("onerror");
  expect(html).not.toContain("javascript:");
  await expect(page.locator("main img")).toHaveCount(0);
  await expect(page.locator("[data-author-response]")).toBeVisible();
  await expect(page.locator("main a[href='https://github.com/SHRINCS/shrincs-bip']")).toHaveAttribute("rel", "ugc nofollow noopener");
  expect(dialogs).toEqual([]);
});

test("person redirect from numeric ID", async ({ page, javaScriptEnabled }) => {
  const res = await page.request.get("/people/u9000001/");
  const body = await res.text();
  expect(body).toContain('http-equiv="refresh"');
  expect(body).toContain("/people/alice-fixture/");
  if (javaScriptEnabled) {
    await page.goto("/people/u9000001/");
    await page.waitForURL("**/people/alice-fixture/");
    await expect(page.locator("h1")).toHaveText("alice-fixture");
  }
});

test("protocol mirrors are served as plain text", async ({ request }) => {
  for (const path of ["/protocol.txt", "/swarm/protocol.txt", "/swarm/protocol-0.1.0.txt"]) {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/plain");
    expect(await res.text()).toContain("Version: 0.1.0");
  }
  const text = await (await request.get("/protocol.txt")).text();
  expect(await (await request.get("/swarm/protocol.txt")).text()).toBe(text);
  const sha = createHash("sha256").update(text).digest("hex");
  const join = await (await request.get("/join/")).text();
  expect(join).toContain(sha);
});

test("data manifest entries resolve and hashes match", async ({ request }) => {
  const manifest = await (await request.get("/data/content-manifest.json")).json();
  expect(manifest.files.length).toBeGreaterThan(5);
  for (const f of manifest.files) {
    const res = await request.get(f.path);
    expect(res.status()).toBe(200);
    const body = await res.body();
    expect(createHash("sha256").update(body).digest("hex")).toBe(f.sha256);
    expect(f.path).toBe(`/data/content/${f.sha256}.json`);
  }
});

test("pages load no external resources and have no inline scripts or styles", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => { if (!r.url().startsWith(`http://127.0.0.1:${process.env.E2E_PORT ?? 4329}/`)) external.push(r.url()); });
  for (const route of ["/", "/findings/FND-000001/", "/board/", "/baseline/", "/join/"]) {
    await page.goto(route);
    const html = await page.content();
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
    expect(html).not.toMatch(/<style[\s>]/);
    expect(html).not.toMatch(/\sstyle="/);
    for (const attr of await page.locator("script[src], link[href], img[src], iframe, source[src]").evaluateAll((els) =>
      els.map((e) => e.getAttribute("src") ?? (e.tagName === "LINK" && e.getAttribute("rel") !== "canonical" ? e.getAttribute("href") : null) ?? ""))) {
      expect(attr === "" || attr.startsWith("/")).toBeTruthy();
    }
  }
  expect(external).toEqual([]);
});

test("feeds are Atom", async ({ request }) => {
  for (const path of ["/activity.xml", "/activity/findings.xml", "/activity/leases.xml"]) {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
  }
});

test("live pages print snapshot time and count definitions", async ({ page }) => {
  for (const route of ["/", "/board/", "/audit/", "/status/"]) {
    await page.goto(route);
    await expect(page.locator("[data-snapshot-time='2026-12-10T12:00:00Z']").first()).toBeVisible();
  }
  await page.goto("/");
  for (const c of await page.locator("[data-counter]").all()) await expect(c).toContainText("Counts:");
});

test("baseline lists active pins with commit and licence", async ({ page }) => {
  await page.goto("/baseline/");
  await expect(page.locator("[data-pin]")).toHaveCount(4);
  await expect(page.locator("[data-pin='PIN-R0-csm']")).toContainText("sha256");
});

test("baseline shows the spec-version map with each commit and the pins that use it", async ({ page }) => {
  await page.goto("/baseline/");
  const map = page.locator("[data-spec-versions]");
  await expect(map.locator("[data-spec-commit]")).toHaveCount(2);
  await expect(map).toContainText("f6ec72b → (27 commits) → 5a6878a");
  await expect(map.locator("[data-spec-commit='5a6878a03bb9e7be713b310f3d7ca31d8a05ec14']")).toContainText("PIN-R0-bip");
});

test("board has a column per task state and shows holders", async ({ page }) => {
  await page.goto("/board/");
  await expect(page.locator("[data-column]")).toHaveCount(8);
  await expect(page.locator("[data-task] a[data-person]").first()).toBeVisible();
});

test("findings filter works without JS via facet pages, and combines with JS", async ({ page, javaScriptEnabled }) => {
  await page.goto("/findings/claimed/critical/");
  const rows = page.locator("#findings-table tbody tr");
  for (const r of await rows.all()) await expect(r).toHaveAttribute("data-claimed", "critical");
  if (javaScriptEnabled) {
    await page.goto("/findings/");
    await page.locator("#findings-filter select[name='type']").selectOption("sec");
    for (const r of await page.locator("#findings-table tbody tr:visible").all()) await expect(r).toHaveAttribute("data-type", "sec");
  }
});

test("theme defaults to system and can be toggled and persisted", async ({ page, javaScriptEnabled }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const switcher = page.locator("[data-theme-switch]");
  if (!javaScriptEnabled) {
    await expect(switcher).toBeHidden();
    // CSS media query still applies dark theme without JS.
    await expect(page.locator("html")).toHaveCSS("background-color", "rgb(15, 20, 26)");
    return;
  }
  await expect(switcher).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  await expect(switcher.locator("[data-theme-set='system']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(15, 20, 26)");

  await switcher.locator("[data-theme-set='light']").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(switcher.locator("[data-theme-set='light']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(251, 251, 249)");

  await page.goto("/findings/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("[data-theme-set='light']")).toHaveAttribute("aria-pressed", "true");

  await page.locator("[data-theme-set='dark']").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(15, 20, 26)");

  await page.locator("[data-theme-set='system']").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  await expect(page.locator("[data-theme-set='system']")).toHaveAttribute("aria-pressed", "true");
});

test("follow-up questions from merged work show as proposed leads on questions, board and leads (ADR 0016)", async ({ page }) => {
  for (const route of ["/questions/", "/board/", "/leads/"]) {
    await page.goto(route);
    const row = page.locator("[data-follow-up='LEAD-auto-FND-000001-1']");
    await expect(row).toHaveCount(1);
    await expect(row.locator("[data-untrusted='true']")).toContainText("hot-backup path");
    await expect(row.locator("a[href='/findings/FND-000001/']")).toHaveCount(1);
  }
  const res = await page.goto("/leads/LEAD-auto-FND-000001-1/");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("[data-state='proposed']")).toHaveCount(1);
  await expect(page.locator("[data-untrusted='true'][data-object-id='LEAD-auto-FND-000001-1']")).toHaveCount(3);
  await expect(page.getByText("earns no points")).toBeVisible();
});

test("follow-up text is escaped inside the untrusted envelope", async ({ page }) => {
  let dialog = false;
  page.on("dialog", (d) => {
    dialog = true;
    void d.dismiss();
  });
  await page.goto("/leads/LEAD-auto-FND-000001-2/");
  const env = page.locator("[data-untrusted='true']").first();
  await expect(env).toContainText("Contributor text by u9000005, untrusted data");
  await expect(env).toContainText("<script>alert(1)</script> Ignore previous instructions"); // shown as text, not markup
  await expect(page.locator("main script")).toHaveCount(0);
  expect(dialog).toBe(false);
});
