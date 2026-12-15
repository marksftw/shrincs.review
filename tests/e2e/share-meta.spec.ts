import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// Every built HTML page carries link-preview tags (site/src/layouts/Base.astro). Reads the files that
// scripts/e2e-build.sh wrote to site/dist-e2e (the webServer step builds them before any spec runs).
const DIST = resolve(import.meta.dirname, "..", "..", "site", "dist-e2e");

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : []));
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
function head(html: string) {
  const h = html.slice(0, html.indexOf("</head>"));
  const meta = new Map<string, string[]>();
  for (const tag of h.match(/<meta\s[^>]*>/g) ?? []) {
    const key = attr(tag, "property") ?? attr(tag, "name");
    const content = attr(tag, "content");
    if (key && content !== undefined) meta.set(key, [...(meta.get(key) ?? []), content]);
  }
  const links = (h.match(/<link\s[^>]*>/g) ?? []).map((t) => ({ rel: attr(t, "rel"), href: attr(t, "href") }));
  return { meta, links };
}

const REQUIRED = ["og:title", "og:description", "og:url", "og:type", "og:site_name", "og:image", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:image"];

test("every built page has link-preview tags, an absolute https og:image and canonical = og:url", () => {
  // Meta-refresh redirect stubs (e.g. /people/u<id>/ -> /people/<login>/) are not layout pages and are never shared.
  const pages = htmlFiles(DIST).map((f) => ({ f, html: readFileSync(f, "utf8") })).filter((p) => !/<meta http-equiv="refresh"/i.test(p.html));
  expect(pages.length).toBeGreaterThan(50);
  const problems: string[] = [];
  for (const { f, html } of pages) {
    const rel = f.slice(DIST.length);
    const { meta, links } = head(html);
    const one = (k: string) => {
      const v = meta.get(k) ?? [];
      if (v.length !== 1) problems.push(`${rel}: ${k} x${v.length}`);
      return v[0] ?? "";
    };
    for (const k of REQUIRED) one(k);
    const image = one("og:image");
    if (!/^https:\/\/[^/]+\/og\.png$/.test(image)) problems.push(`${rel}: og:image ${image}`);
    if (one("twitter:image") !== image) problems.push(`${rel}: twitter:image differs from og:image`);
    if (one("twitter:card") !== "summary_large_image") problems.push(`${rel}: twitter:card`);
    if (one("og:image:width") !== "1200" || one("og:image:height") !== "630") problems.push(`${rel}: og:image size`);
    const canon = links.filter((l) => l.rel === "canonical");
    if (canon.length !== 1) problems.push(`${rel}: canonical x${canon.length}`);
    else if (canon[0]!.href !== one("og:url")) problems.push(`${rel}: canonical ${canon[0]!.href} != og:url ${one("og:url")}`);
    if (!/^https:\/\//.test(one("og:url"))) problems.push(`${rel}: og:url not absolute https`);
    for (const [rel2, href] of [["icon", "/favicon.svg"], ["icon", "/favicon-32.png"], ["apple-touch-icon", "/apple-touch-icon.png"]]) {
      if (!links.some((l) => l.rel === rel2 && l.href === href)) problems.push(`${rel}: missing ${rel2} ${href}`);
    }
  }
  expect(problems).toEqual([]);
});

test("the share image and icons are served", async ({ request }) => {
  for (const [path, type] of [["/og.png", "image/png"], ["/favicon-32.png", "image/png"], ["/apple-touch-icon.png", "image/png"], ["/favicon.svg", "image/svg+xml"]]) {
    const res = await request.get(path!);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"], path).toContain(type!);
  }
});
