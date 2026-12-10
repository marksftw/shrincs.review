// webhook-ingest core (03 §2.3 D "Webhook flow"; 01 §6.1 internal HMAC credential; REQ-741, REQ-762).
// Pure, dependency-free logic. The Lambda handler (handler.ts) injects storage, queues and the HTTP forwarder.
import { createHmac, timingSafeEqual } from "node:crypto";

export const MAX_BODY_BYTES = 1024 * 1024; // reject bodies over 1 MiB before any other work
export const BOT_SENDERS = new Set(["shrincs-review-bot[bot]", "shrincs-review-orchestrator[bot]"]);

export interface IngestRequest {
  headers: Record<string, string | undefined>; // lower-cased names
  body: string; // raw body, exactly as received
}

export type Route = "jobs" | "api" | "hygiene";

export interface NormalizedEvent {
  kind: string; // e.g. "pull_request.opened"
  delivery: string;
  repo: string | null;
  sender: { id: number | null; login: string | null };
  pr?: {
    number: number;
    head_sha: string;
    base_ref: string;
    head_ref: string;
    head_repo: string | null;
    title: string;
    author_id: number;
    author_login: string;
    state: string;
    merged: boolean;
    merge_commit_sha: string | null;
  };
  push?: { ref: string; before: string; after: string };
  merge_group?: { head_sha: string; head_ref: string };
  discussion?: { number: number; category: string | null; author_id: number | null };
}

export interface IngestDeps {
  webhookSecret: string;
  /** Conditional put (`If-None-Match: *`). Resolves false when the key already exists. */
  putIfAbsent(key: string, body: string): Promise<boolean>;
  send(route: Route, event: NormalizedEvent): Promise<void>;
}

export interface IngestResult {
  status: number;
  outcome: "accepted" | "duplicate" | "ignored-bot-label" | "ignored-event" | "bad-signature" | "too-large" | "bad-request";
  routes?: Route[];
}

export function signGithub(secret: string, body: string): string {
  return `sha256=${createHmac("sha256", secret).update(body, "utf8").digest("hex")}`;
}

/** Constant-time check of `X-Hub-Signature-256`. */
export function verifyGithubSignature(secret: string, body: string, header: string | undefined): boolean {
  if (!header || !header.startsWith("sha256=")) return false;
  const expected = Buffer.from(signGithub(secret, body), "utf8");
  const given = Buffer.from(header, "utf8");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Headers for `POST /internal/events` (ADR 0007): HMAC-SHA256 over `timestamp.delivery.body`. */
export function signInternal(secret: string, timestamp: string, delivery: string, body: string): Record<string, string> {
  const sig = createHmac("sha256", secret).update(`${timestamp}.${delivery}.${body}`, "utf8").digest("hex");
  return {
    "x-shrincs-timestamp": timestamp,
    "x-shrincs-delivery": delivery,
    "x-shrincs-signature-256": `sha256=${sig}`,
  };
}

type Json = Record<string, any>; // GitHub payloads are untrusted, shape-checked field by field below

function str(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}
function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function normalize(eventName: string, delivery: string, p: Json): NormalizedEvent {
  const action = str(p.action);
  const ev: NormalizedEvent = {
    kind: action ? `${eventName}.${action}` : eventName,
    delivery,
    repo: str(p.repository?.full_name),
    sender: { id: num(p.sender?.id), login: str(p.sender?.login) },
  };
  if (eventName === "pull_request" && p.pull_request) {
    const pr = p.pull_request;
    ev.pr = {
      number: num(pr.number) ?? 0,
      head_sha: str(pr.head?.sha) ?? "",
      base_ref: str(pr.base?.ref) ?? "",
      head_ref: str(pr.head?.ref) ?? "",
      head_repo: str(pr.head?.repo?.full_name),
      title: str(pr.title) ?? "",
      author_id: num(pr.user?.id) ?? 0,
      author_login: str(pr.user?.login) ?? "",
      state: str(pr.state) ?? "",
      merged: pr.merged === true,
      merge_commit_sha: str(pr.merge_commit_sha),
    };
  }
  if (eventName === "push") ev.push = { ref: str(p.ref) ?? "", before: str(p.before) ?? "", after: str(p.after) ?? "" };
  if (eventName === "merge_group" && p.merge_group) {
    ev.merge_group = { head_sha: str(p.merge_group.head_sha) ?? "", head_ref: str(p.merge_group.head_ref) ?? "" };
  }
  if ((eventName === "discussion" || eventName === "discussion_comment") && p.discussion) {
    ev.discussion = { number: num(p.discussion.number) ?? 0, category: str(p.discussion.category?.slug), author_id: num(p.discussion.user?.id) };
  }
  return ev;
}

/** Fan-out table: which internal consumers see which events. */
export function routesFor(eventName: string, action: string | null, p: Json): Route[] {
  switch (eventName) {
    case "pull_request": {
      const r: Route[] = ["hygiene", "api"];
      if (action === "opened" || action === "synchronize" || action === "reopened") r.push("jobs");
      return r;
    }
    case "merge_group":
      return ["hygiene", "jobs"];
    case "push":
      return typeof p.ref === "string" && p.ref === `refs/heads/${p.repository?.default_branch ?? "main"}` ? ["api", "jobs"] : [];
    case "pull_request_review":
    case "check_suite":
    case "check_run":
    case "workflow_run":
    case "issues":
    case "discussion":
    case "discussion_comment":
      return ["hygiene"];
    case "issue_comment":
    case "pull_request_review_comment":
      return ["hygiene"];
    case "installation":
    case "installation_repositories":
      return ["api"];
    default:
      return [];
  }
}

export async function ingest(req: IngestRequest, deps: IngestDeps): Promise<IngestResult> {
  if (Buffer.byteLength(req.body, "utf8") > MAX_BODY_BYTES) return { status: 413, outcome: "too-large" };
  if (!verifyGithubSignature(deps.webhookSecret, req.body, req.headers["x-hub-signature-256"])) {
    return { status: 401, outcome: "bad-signature" };
  }
  const eventName = req.headers["x-github-event"];
  const delivery = req.headers["x-github-delivery"];
  if (!eventName || !delivery || !/^[A-Za-z0-9-]{1,100}$/.test(delivery)) return { status: 400, outcome: "bad-request" };
  let payload: Json;
  try {
    payload = JSON.parse(req.body) as Json;
  } catch {
    return { status: 400, outcome: "bad-request" };
  }
  const action = str(payload.action);
  // Drop self-triggered label loops early (03 §2.3 D step 2).
  if ((action === "labeled" || action === "unlabeled") && BOT_SENDERS.has(str(payload.sender?.login) ?? "")) {
    return { status: 202, outcome: "ignored-bot-label" };
  }
  const routes = routesFor(eventName, action, payload);
  if (!(await deps.putIfAbsent(`audit/${delivery}`, req.body))) return { status: 200, outcome: "duplicate" };
  if (routes.length === 0) return { status: 202, outcome: "ignored-event" };
  const ev = normalize(eventName, delivery, payload);
  for (const r of routes) await deps.send(r, ev);
  return { status: 202, outcome: "accepted", routes };
}
