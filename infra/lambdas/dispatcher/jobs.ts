// Job model shared by dispatcher, result-collector and reaper (03 §2.3 B "Who may trigger a job", "Lifetime & Spot
// recovery", "Concurrency and cost caps"; 01 REQ-583, REQ-585). One DynamoDB `jobs` table (hash key `job_id`) holds
// three item kinds: job records, `instance#<id>` pointers and `latest#<pr>` push markers (ADR 5031).
import { matchAny } from "../../../checker/src/glob.ts";

export const JOB_STATES = ["QUEUED", "RUNNING", "DONE", "FAILED", "TIMED_OUT", "CANCELLED"] as const;
export type JobState = (typeof JOB_STATES)[number];
export const TERMINAL: ReadonlySet<JobState> = new Set(["DONE", "FAILED", "TIMED_OUT", "CANCELLED"]);

const NEXT: Record<JobState, JobState[]> = {
  QUEUED: ["RUNNING", "FAILED", "CANCELLED"],
  RUNNING: ["DONE", "FAILED", "TIMED_OUT", "CANCELLED"],
  DONE: [],
  FAILED: [],
  TIMED_OUT: [],
  CANCELLED: [],
};

export function canTransition(from: JobState, to: JobState): boolean {
  return NEXT[from].includes(to);
}

/** States a record must be in for a conditional write moving it to `to`. */
export function sourcesOf(to: JobState): JobState[] {
  return JOB_STATES.filter((s) => canTransition(s, to));
}

export type Market = "spot" | "on-demand";

export interface JobTypeSpec {
  /** Touched (non-removed) paths that make a PR need this job. */
  globs: string[];
  timeout_min: number;
  phase: "MVP" | "LATER";
}

/** 03 §2.3 B job types. Only `harness-untrusted` is MVP; the others stay off unless ENABLED_JOB_TYPES lists them. */
export const JOB_TYPES: Record<string, JobTypeSpec> = {
  "harness-untrusted": { globs: ["findings/FND-*/evidence/**"], timeout_min: 15, phase: "MVP" },
  crosstest: { globs: ["crosstest/vectors/**", "crosstest/adapters/**", "crosstest/model/**"], timeout_min: 45, phase: "LATER" },
  "lean-build": { globs: ["proofs/lean/**"], timeout_min: 90, phase: "LATER" },
  "rocq-build": { globs: ["proofs/rocq/**"], timeout_min: 90, phase: "LATER" },
};

/** Boot + staging allowance added to the container timeout before the reaper calls a job overdue. */
export const BOOT_GRACE_MIN = 10;

export interface JobRecord {
  kind: "job";
  job_id: string;
  pr: number;
  head_sha: string;
  job_type: string;
  author_id: number;
  market: Market;
  /** 1 for the first run, 2 for the single on-demand re-run after a Spot interruption. */
  attempt: number;
  parent_job_id?: string;
  state: JobState;
  created_at: string;
  instance_id?: string;
  started_at?: string;
  deadline_at?: string;
  finished_at?: string;
  /** UTC day the job started, for the job-hours cap. */
  day?: string;
  check_run_id?: number;
  /** Set once by the result-collector's single-collection guard. */
  collected_at?: string;
  /** Check-run conclusion the collector posted (success | failure | timed_out | cancelled). */
  conclusion?: string;
  reason?: string;
  /** Collector-validated manifest fields (structured only, REQ-577). */
  result?: { status: string; exit_code: number; duration_s: number; tests?: { passed: number; failed: number; skipped: number } };
  log_url?: string;
  spot_interrupted_at?: string;
  terminated_at?: string;
  requeued?: boolean;
  /** DynamoDB TTL (epoch seconds). */
  expires_at: number;
}

export interface InstancePointer {
  kind: "instance";
  job_id: string; // `instance#<instance-id>`
  target: string; // the job record's job_id
  expires_at: number;
}

export interface LatestPush {
  kind: "latest";
  job_id: string; // `latest#<pr>`
  head_sha: string;
  at: string;
  expires_at: number;
}

export type JobItem = JobRecord | InstancePointer | LatestPush;

/** Conditional-write options: the item's `state` must be one of `state_in`; the listed attributes must be absent. */
export interface WriteCondition {
  state_in?: JobState[];
  attribute_not_exists?: string[];
}

/** Narrow port over the DynamoDB `jobs` table (GetItem / PutItem / UpdateItem / Scan names kept). */
export interface JobsTablePort {
  getItem(job_id: string): Promise<JobItem | undefined>;
  /** PutItem. With `ifAbsent`, ConditionExpression `attribute_not_exists(job_id)`; resolves false when it exists. */
  putItem(item: JobItem, opts?: { ifAbsent?: boolean }): Promise<boolean>;
  /**
   * UpdateItem: SET the fields (a field whose value is `undefined` is REMOVEd) under `cond`; resolves false on
   * ConditionalCheckFailedException.
   */
  updateItem(job_id: string, set: Record<string, unknown>, cond?: WriteCondition): Promise<boolean>;
  /** Scan of job records (kind = job) not yet expired. The table stays small: TTL removes old rows. */
  scanJobs(): Promise<JobRecord[]>;
}

export const instanceKey = (id: string) => `instance#${id}`;
export const latestKey = (pr: number) => `latest#${pr}`;

/** Deterministic job ID: the same PR, type and commit map to one job (and one quota consumption). */
export function jobId(pr: number, jobType: string, headSha: string, attempt = 1): string {
  return `${jobType}-${pr}-${headSha.slice(0, 40)}${attempt > 1 ? `-a${attempt}` : ""}`;
}

export const INSTANCE_ID_RE = /^i-[0-9a-f]{8,17}$/;

export async function jobByInstance(table: JobsTablePort, instanceId: string): Promise<JobRecord | undefined> {
  if (!INSTANCE_ID_RE.test(instanceId)) return undefined;
  const p = await table.getItem(instanceKey(instanceId));
  if (!p || p.kind !== "instance") return undefined;
  const j = await table.getItem(p.target);
  return j && j.kind === "job" ? j : undefined;
}

export function utcDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Job types whose globs match any touched path, restricted to the enabled types. */
export function jobTypesFor(paths: string[], enabled: readonly string[]): string[] {
  return enabled.filter((t) => JOB_TYPES[t] && paths.some((p) => matchAny(p, JOB_TYPES[t]!.globs)));
}

/** Job-hours charged to `day`: actual runtime for finished jobs, the full timeout for running ones. */
export function jobHoursUsed(jobs: JobRecord[], day: string): number {
  let h = 0;
  for (const j of jobs) {
    if (j.day !== day || !j.started_at) continue;
    if (j.state === "RUNNING") h += (JOB_TYPES[j.job_type]?.timeout_min ?? 90) / 60;
    else if (j.finished_at) h += Math.max(0, Date.parse(j.finished_at) - Date.parse(j.started_at)) / 3_600_000;
  }
  return h;
}

export function runningCount(jobs: JobRecord[]): number {
  return jobs.filter((j) => j.state === "RUNNING").length;
}

/** Check-run name for a job type. Never a required check (01 §5.9: harness results are informational). */
export function checkName(jobType: string): string {
  return `shrincs-job/${jobType}`;
}
