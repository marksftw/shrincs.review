// AWS Lambda function-URL handler factory for webhook-ingest with injected deps (kept for tests and reuse).
// The deployed entrypoint is main.ts, which wires S3, SQS, Lambda and the Task API client (ADR 5024).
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
