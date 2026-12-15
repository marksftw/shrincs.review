// Lambda@Edge origin-response for the site distribution's DEFAULT behaviour only (S3 origin `site`, ADR 5072).
// The S3 origin is read through OAC without s3:ListBucket, so a missing key comes back as 403 AccessDenied XML
// (404 NoSuchKey if ListBucket is ever granted). This replaces exactly those responses with the site's own 404
// page and status 404. It is not attached to /api/*, /auth/*, /internal/*, /healthz, /findings/FND-* or /data/*,
// so the Task API's 403/404 JSON bodies pass through untouched; a distribution-wide custom_error_response would
// have rewritten them too.

export interface CfHeader {
  key?: string;
  value: string;
}
export type CfHeaders = Record<string, CfHeader[]>;

export interface OriginResponseEvent {
  Records: {
    cf: {
      request: { method: string; uri: string; headers?: CfHeaders; origin?: { s3?: { domainName?: string; path?: string } } };
      response: { status: string; statusDescription?: string; headers: CfHeaders; body?: string; bodyEncoding?: "text" | "base64" };
    };
  }[];
}

export type CfResponse = OriginResponseEvent["Records"][number]["cf"]["response"];

/** Where the 404 page lives: bucket, key and region from the S3 origin of the request. */
export interface PageLocation {
  bucket: string;
  key: string;
  region: string;
}

/** Site page that serves as the body (Astro builds src/pages/404.astro to /404.html). */
export const NOT_FOUND_PAGE = "404.html";
/** Shown when the 404 page itself cannot be read (it still carries status 404 and noindex). */
export const FALLBACK_HTML = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Not found</title></head><body><h1>Page not found</h1><p><a href="/">shrincs.review</a></p></body></html>\n';
/** The edge caches generated 404s briefly, so a page published a moment later shows up quickly. */
export const CACHE_CONTROL = "public, max-age=60";

/** S3 missing-object statuses (403 without ListBucket, 404 with it). Anything else passes through. */
export function isMissingObject(method: string, status: string): boolean {
  return (method === "GET" || method === "HEAD") && (status === "403" || status === "404");
}

/**
 * Parse the S3 origin domain (`<bucket>.s3.<region>.amazonaws.com`, `<bucket>.s3-<region>.amazonaws.com` or the
 * legacy `<bucket>.s3.amazonaws.com` = us-east-1) and the origin path (`/site`) into the 404 page location.
 */
export function pageLocation(domainName: string | undefined, originPath: string | undefined): PageLocation | null {
  if (!domainName) return null;
  const m = /^([a-z0-9][a-z0-9.-]{1,61}[a-z0-9])\.s3(?:[.-]([a-z0-9-]+))?\.amazonaws\.com$/.exec(domainName.toLowerCase());
  if (!m) return null;
  const prefix = (originPath ?? "").replace(/^\/+|\/+$/g, "");
  return { bucket: m[1] as string, key: prefix ? `${prefix}/${NOT_FOUND_PAGE}` : NOT_FOUND_PAGE, region: m[2] ?? "us-east-1" };
}

export type PageReader = (loc: PageLocation) => Promise<string>;

/** Pure decision + response shaping; `read` fetches the page (cached by the caller). */
export async function handleOriginResponse(event: OriginResponseEvent, read: PageReader, log: (msg: string, f: Record<string, unknown>) => void = () => {}): Promise<CfResponse> {
  const cf = event.Records[0]?.cf;
  if (!cf) throw new Error("not a CloudFront event");
  const { request, response } = cf;
  if (!isMissingObject(request.method, response.status)) return response;

  const loc = pageLocation(request.origin?.s3?.domainName ?? request.headers?.host?.[0]?.value, request.origin?.s3?.path);
  let body = FALLBACK_HTML;
  if (loc) {
    try {
      body = await read(loc);
    } catch (e) {
      log("edge-not-found: cannot read the 404 page; using the fallback", { bucket: loc.bucket, key: loc.key, error: (e as Error).name });
    }
  } else {
    log("edge-not-found: no S3 origin on the request; using the fallback", { uri: request.uri });
  }
  // Modify in place (the AWS origin-response pattern): Via and Transfer-Encoding are read-only and must stay.
  const headers: CfHeaders = { ...response.headers };
  for (const k of Object.keys(headers)) if (k.startsWith("x-amz-")) delete headers[k];
  headers["content-type"] = [{ key: "Content-Type", value: "text/html; charset=utf-8" }];
  headers["cache-control"] = [{ key: "Cache-Control", value: CACHE_CONTROL }];
  headers["x-robots-tag"] = [{ key: "X-Robots-Tag", value: "noindex" }];
  const out: CfResponse = { ...response, status: "404", statusDescription: "Not Found", headers };
  if (request.method === "GET") {
    out.body = body;
    out.bodyEncoding = "text";
  } else {
    delete out.body;
  }
  return out;
}
