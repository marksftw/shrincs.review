// Lambda entrypoint for `edge-not-found` (Lambda@Edge, origin-response, Node 22, x86_64; ADR 5072).
// Lambda@Edge has no environment variables: the bucket, key prefix and region come from the request's S3 origin.
// The 404 page is read with the function's role (s3:GetObject on <site bucket>/site/404.html only) and cached
// per execution environment for five minutes.
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { handleOriginResponse, type CfResponse, type OriginResponseEvent, type PageLocation } from "./handler.ts";

/** Lambda@Edge cannot have environment variables. */
export const REQUIRED_ENV = [] as const;

const TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; body: string }>();
const clients = new Map<string, S3Client>();

async function readPage(loc: PageLocation): Promise<string> {
  const id = `${loc.bucket}/${loc.key}`;
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.body;
  let client = clients.get(loc.region);
  if (!client) {
    client = new S3Client({ region: loc.region });
    clients.set(loc.region, client);
  }
  const r = await client.send(new GetObjectCommand({ Bucket: loc.bucket, Key: loc.key }));
  const body = (await r.Body?.transformToString("utf-8")) ?? "";
  if (!body) throw new Error("empty 404 page");
  cache.set(id, { at: Date.now(), body });
  return body;
}

export async function handler(event: OriginResponseEvent): Promise<CfResponse> {
  return handleOriginResponse(event, readPage, (msg, f) => console.log(JSON.stringify({ level: "warn", msg, ...f })));
}
