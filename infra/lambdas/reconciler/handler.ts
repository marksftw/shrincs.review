// reconciler (03 §2.3 D step 2a; 01 REQ-564, REQ-732; T-09; ADR 5035). Every 15 minutes:
//   1. redeliver webhook deliveries that never got a 2xx inside the lookback window, each guid at most once
//      (checkpointed), bounded per run;
//   2. when the Task API is reachable again, re-run `hygiene` on open PRs labelled `hygiene:lease-unverified` so
//      the lease is verified and the PR linked (REQ-564).
import type { NormalizedEvent } from "../webhook-ingest/core.ts";
import type { HookDelivery, ReconcilerCheckpoint, ReconcilerDeps } from "./ports.ts";

export const UNVERIFIED_LABEL = "hygiene:lease-unverified";

export interface ReconcilerResult {
  redelivered: string[];
  resynced: number[];
  api_reachable: boolean;
  truncated: boolean;
}

export function parseCheckpoint(raw: string | undefined): ReconcilerCheckpoint {
  if (!raw) return { version: 1, redelivered: {} };
  try {
    const v = JSON.parse(raw) as ReconcilerCheckpoint;
    if (v && v.version === 1 && v.redelivered && typeof v.redelivered === "object") return v;
  } catch {
    // fall through: a corrupt checkpoint is replaced (worst case: one extra redelivery per guid)
  }
  return { version: 1, redelivered: {} };
}

/** Guids with no successful attempt, oldest first, each with the newest attempt's delivery ID. */
export function failedDeliveries(ds: HookDelivery[], sinceMs: number): { guid: string; id: number }[] {
  const byGuid = new Map<string, { ok: boolean; id: number; at: number; first: number }>();
  for (const d of ds) {
    const at = Date.parse(d.delivered_at);
    if (!(at >= sinceMs)) continue;
    const ok = d.status_code >= 200 && d.status_code < 300;
    const cur = byGuid.get(d.guid);
    if (!cur) byGuid.set(d.guid, { ok, id: d.id, at, first: at });
    else {
      cur.ok ||= ok;
      if (at > cur.at) Object.assign(cur, { id: d.id, at });
      cur.first = Math.min(cur.first, at);
    }
  }
  return [...byGuid.entries()].filter(([, v]) => !v.ok).sort((a, b) => a[1].first - b[1].first).map(([guid, v]) => ({ guid, id: v.id }));
}

function resyncEvent(pr: number, now: Date): NormalizedEvent {
  return {
    kind: "pull_request.edited", delivery: `reconciler-${pr}-${now.getTime()}`, repo: null, sender: { id: null, login: null },
    // hygiene re-reads every PR fact from GitHub; only the number and `open` state are taken from here.
    pr: { number: pr, head_sha: "", base_ref: "", head_ref: "", head_repo: null, title: "", author_id: 0, author_login: "", state: "open", merged: false, merge_commit_sha: null },
  };
}

export async function reconcile(d: ReconcilerDeps): Promise<ReconcilerResult> {
  const now = d.now();
  const c = d.config;
  const res: ReconcilerResult = { redelivered: [], resynced: [], api_reachable: false, truncated: false };
  const cp = parseCheckpoint(await d.checkpoint.getObject());
  const since = now.getTime() - c.lookbackHours * 3_600_000;
  try {
    const all: HookDelivery[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < c.maxPages; page++) {
      const r = await d.broker.listHookDeliveries({ per_page: c.pageSize, ...(cursor ? { cursor } : {}) });
      all.push(...r.deliveries);
      cursor = r.next_cursor;
      const oldest = r.deliveries.at(-1);
      if (!cursor || !oldest || Date.parse(oldest.delivered_at) < since) break;
      if (page === c.maxPages - 1) res.truncated = true;
    }
    for (const f of failedDeliveries(all, since)) {
      if (cp.redelivered[f.guid]) continue;
      if (res.redelivered.length >= c.maxRedeliveriesPerRun) {
        res.truncated = true;
        break;
      }
      await d.broker.redeliverHookDelivery(f.id);
      cp.redelivered[f.guid] = now.toISOString();
      res.redelivered.push(f.guid);
    }
  } finally {
    // Keep entries a day past the window so a late listing cannot trigger a second redelivery.
    const keep = since - 86_400_000;
    for (const [g, at] of Object.entries(cp.redelivered)) if (Date.parse(at) < keep) delete cp.redelivered[g];
    cp.last_run = now.toISOString();
    await d.checkpoint.putObject(JSON.stringify(cp));
  }

  res.api_reachable = await d.taskApiReachable().catch(() => false);
  if (res.api_reachable) {
    for (let page = 1; res.resynced.length < c.maxResyncPerRun; page++) {
      const items = await d.broker.listIssues({ state: "open", labels: UNVERIFIED_LABEL, per_page: c.pageSize, page });
      for (const i of items) {
        if (!i.pull_request) continue;
        if (res.resynced.length >= c.maxResyncPerRun) {
          res.truncated = true;
          break;
        }
        await d.invokeHygiene(resyncEvent(i.number, now));
        res.resynced.push(i.number);
      }
      if (items.length < c.pageSize) break;
    }
  }
  return res;
}

export function makeHandler(deps: ReconcilerDeps) {
  return async () => {
    const r = await reconcile(deps);
    deps.log("reconciler: done", { ...r });
    return r;
  };
}
