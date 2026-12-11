// merge-queue (01 REQ-751, REQ-752, REQ-753, REQ-755; 03 §2.3 D step 6, §3.2; T-31; ADR 5034).
// Reserved concurrency 1. Triggered by webhook-ingest (an event naming a PR) or by the 15-minute schedule (full,
// bounded scan). Adds open PRs to GitHub's native merge queue when the required `shrincs-gate` check from
// `shrincs-review-bot` passed on the current head SHA and GitHub reports the PR mergeable. It never approves,
// merges directly, pushes or touches rulesets; the rulesets still decide what can merge. Idempotent: PRs already
// in the queue are skipped, and the enqueue is pinned to the head SHA that was checked (`expectedHeadOid`).
import type { MergeQueueDeps, PullSummary } from "./ports.ts";

/** Labels that hold a PR out of the queue even when the gate passed. */
export const HOLD_LABELS = new Set(["hygiene:lease-unverified", "hygiene:conflict", "hygiene:superseded", "kind:platform"]);

export type Skip =
  | "draft" | "base" | "held" | "gate-missing" | "gate-pending" | "gate-failed" | "queued" | "mergeable-unknown" | "not-mergeable"
  | "head-moved" | "platform" | "files-incomplete" | "closed";

export interface MergeQueueResult {
  enqueued: number[];
  skipped: Record<string, Skip>;
  calls: number;
  /** True when the run stopped at the per-run API or enqueue bound; the next run continues. */
  truncated: boolean;
  /** Set by main when the base branch does not exist yet; nothing was looked at (ADR 5062). */
  base_missing?: true;
}

export interface MergeQueueEvent {
  /** Present for webhook-triggered runs: only this PR is looked at. */
  pr?: { number?: number };
  source?: string;
}

/** Platform PRs are merged by humans only (REQ-753); `baseline/**` is CODEOWNERS-gated but queued once approved (REQ-755). */
export function touchesPlatform(paths: string[], isPlatformPath: (p: string) => boolean): boolean {
  return paths.some((p) => isPlatformPath(p) && !p.startsWith("baseline/"));
}

class Budget extends Error {}

export class MergeQueue {
  private calls = 0;
  constructor(private readonly d: MergeQueueDeps) {}

  private async call<T>(f: () => Promise<T>): Promise<T> {
    if (this.calls >= this.d.config.maxApiCalls) throw new Budget();
    this.calls++;
    return f();
  }

  async run(ev: MergeQueueEvent = {}): Promise<MergeQueueResult> {
    this.calls = 0;
    const res: MergeQueueResult = { enqueued: [], skipped: {}, calls: 0, truncated: false };
    const gh = this.d.github;
    try {
      const target = ev.pr?.number;
      if (typeof target === "number" && Number.isInteger(target) && target > 0) {
        const p = await this.call(() => gh.getPull(target));
        if (p.state !== "open") res.skipped[target] = "closed";
        else await this.consider(p, res);
      } else {
        for (let page = 1; ; page++) {
          const list = await this.call(() => gh.listPulls({ state: "open", base: this.d.config.baseRef, per_page: this.d.config.pageSize, page }));
          for (const p of list) {
            if (res.enqueued.length >= this.d.config.maxEnqueuePerRun) {
              res.truncated = true;
              break;
            }
            await this.consider(p, res);
          }
          if (res.truncated || list.length < this.d.config.pageSize) break;
        }
      }
    } catch (e) {
      if (!(e instanceof Budget)) throw e;
      res.truncated = true;
    }
    res.calls = this.calls;
    return res;
  }

  private async consider(p: PullSummary, res: MergeQueueResult): Promise<void> {
    const gh = this.d.github;
    const c = this.d.config;
    const skip = (why: Skip) => void (res.skipped[p.number] = why);
    if (p.draft) return skip("draft");
    if (p.base.ref !== c.baseRef) return skip("base");
    if (p.labels.some((l) => HOLD_LABELS.has(l.name))) return skip("held");
    const sha = p.head.sha;
    // The required check, from the pinned App, on this exact head SHA; the newest run decides.
    const runs = (await this.call(() => gh.listCheckRunsForRef(sha, { check_name: c.gateCheckName })))
      .filter((r) => r.name === c.gateCheckName && r.head_sha === sha && r.app?.slug === c.gateAppSlug)
      .sort((a, b) => b.id - a.id);
    const gate = runs[0];
    if (!gate) return skip("gate-missing");
    if (gate.status !== "completed") return skip("gate-pending");
    if (gate.conclusion !== "success") return skip("gate-failed");
    if (await this.call(() => gh.getMergeQueueEntry(p.node_id))) return skip("queued");
    const detail = await this.call(() => gh.getPull(p.number));
    if (detail.state !== "open") return skip("closed");
    if (detail.head.sha !== sha) return skip("head-moved");
    if (detail.draft) return skip("draft");
    if (detail.mergeable === null) return skip("mergeable-unknown");
    if (!detail.mergeable || detail.mergeable_state === "dirty") return skip("not-mergeable");
    const files = await this.call(() => gh.listPullFiles(p.number));
    // A partial listing (GitHub stops at 3000 files) could hide a platform path: leave the PR to a human.
    if (detail.changed_files === undefined || files.length < detail.changed_files) return skip("files-incomplete");
    // A rename's old path counts too: moving a file out of a platform path changes that path.
    const paths = files.flatMap((f) => (f.previous_filename ? [f.filename, f.previous_filename] : [f.filename]));
    if (touchesPlatform(paths, this.d.isPlatformPath)) return skip("platform");
    await this.call(() => gh.enqueuePullRequest({ pullRequestId: p.node_id, expectedHeadOid: sha }));
    res.enqueued.push(p.number);
  }
}

export function makeHandler(deps: MergeQueueDeps) {
  return async (event: MergeQueueEvent) => {
    const r = await new MergeQueue(deps).run(event ?? {});
    deps.log("merge-queue: done", { enqueued: r.enqueued, skipped: r.skipped, calls: r.calls, truncated: r.truncated });
    return r;
  };
}
