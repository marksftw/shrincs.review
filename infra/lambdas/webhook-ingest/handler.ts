// AWS Lambda function-URL handler for webhook-ingest. AWS clients are injected so the core stays testable and
// this repository carries no AWS SDK dependency until deploy work starts (owner action, out of scope this session).
import { ingest, type IngestDeps } from "./core.ts";

export interface FunctionUrlEvent {
  headers?: Record<string, string | undefined>;
  body?: string;
  isBase64Encoded?: boolean;
}

export function makeHandler(deps: IngestDeps) {
  return async (event: FunctionUrlEvent): Promise<{ statusCode: number; body: string }> => {
    const raw = event.body ?? "";
    const body = event.isBase64Encoded ? Buffer.from(raw, "base64").toString("utf8") : raw;
    const headers: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(event.headers ?? {})) headers[k.toLowerCase()] = v;
    const r = await ingest({ headers, body }, deps);
    // Never echo payload content back.
    return { statusCode: r.status, body: JSON.stringify({ outcome: r.outcome }) };
  };
}
