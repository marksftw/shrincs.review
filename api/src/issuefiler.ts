// IssueFiler backed by `broker-reporter` (infra/modules/github-app-broker): an installation token of the bot App
// with the fixed scope {issues: write} on the content repository. The API sends no scope; the broker's own
// configuration fixes it. Duplicate search uses the same token (issues: write includes issues: read).
// Any broker or GitHub failure throws; fileBug turns that into the manual-filing fallback.
import type { IssueFiler } from "./bugreport.ts";

export interface BrokerToken {
  token: string;
  expires_at: string;
  permissions: Record<string, string>;
}

/** Invokes one Lambda function synchronously (JSON in, JSON out). */
export interface Invoker {
  invoke(functionName: string, payload: unknown): Promise<unknown>;
}

export const ISSUE_FILER_TIMEOUT_MS = 10_000;

export class BrokerIssueFiler implements IssueFiler {
  private cached: BrokerToken | undefined;

  constructor(
    private readonly invoker: Invoker,
    private readonly functionName: string,
    private readonly repo: string,
    private readonly opts: { fetch?: typeof fetch; now?: () => number; apiBase?: string; timeoutMs?: number } = {},
  ) {}

  private async broker(): Promise<BrokerToken> {
    const now = (this.opts.now ?? Date.now)();
    const c = this.cached;
    if (c && Date.parse(c.expires_at) - 5 * 60_000 > now) return c;
    const r = (await this.invoker.invoke(this.functionName, { action: "token" })) as Partial<BrokerToken> | null;
    if (!r || typeof r.token !== "string" || !r.token || typeof r.expires_at !== "string") throw new Error("broker-reporter: malformed token response");
    this.cached = { token: r.token, expires_at: r.expires_at, permissions: r.permissions ?? {} };
    return this.cached;
  }

  private async gh<T>(method: string, path: string, body?: unknown): Promise<T> {
    const { token } = await this.broker();
    const f = this.opts.fetch ?? fetch;
    const res = await f(`${this.opts.apiBase ?? "https://api.github.com"}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "shrincs-review-api", ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(this.opts.timeoutMs ?? ISSUE_FILER_TIMEOUT_MS),
    });
    if (res.status === 401) this.cached = undefined;
    if (!res.ok) throw new Error(`github: ${method} ${path.split("?")[0]} -> ${res.status}`);
    return (await res.json()) as T;
  }

  async hasIssuesWrite(): Promise<boolean> {
    return (await this.broker()).permissions.issues === "write";
  }

  async searchOpenBugs() {
    const rows = await this.gh<{ number: number; html_url: string; title: string; labels: ({ name?: string } | string)[]; pull_request?: unknown }[]>(
      "GET",
      `/repos/${this.repo}/issues?state=open&labels=bug&per_page=100`,
    );
    return rows.filter((i) => !i.pull_request).map((i) => ({ number: i.number, url: i.html_url, title: i.title, labels: i.labels.map((l) => (typeof l === "string" ? l : (l.name ?? ""))) }));
  }

  async create(title: string, body: string, labels: string[]) {
    const r = await this.gh<{ number: number; html_url: string }>("POST", `/repos/${this.repo}/issues`, { title, body, labels });
    return { number: r.number, url: r.html_url };
  }

  async comment(issue: number, body: string) {
    const r = await this.gh<{ html_url: string }>("POST", `/repos/${this.repo}/issues/${issue}/comments`, { body });
    return { url: r.html_url };
  }
}

/** Lambda invoker for the API host (instance role; reaches lambda.<region>.amazonaws.com through the egress proxy). */
export async function lambdaInvoker(): Promise<Invoker> {
  const { LambdaClient, InvokeCommand } = await import("@aws-sdk/client-lambda");
  const client = new LambdaClient({});
  return {
    async invoke(functionName, payload) {
      const r = await client.send(new InvokeCommand({ FunctionName: functionName, InvocationType: "RequestResponse", Payload: Buffer.from(JSON.stringify(payload ?? {})) }));
      const text = r.Payload ? Buffer.from(r.Payload).toString("utf8") : "";
      if (r.FunctionError) throw new Error(`${functionName}: ${r.FunctionError}`);
      return text ? JSON.parse(text) : undefined;
    },
  };
}

/** On unless ISSUE_FILER=0; needs BROKER_REPORTER_FUNCTION_NAME. Tests build the app without it (createApp). */
export function issueFilerEnabled(env: Record<string, string | undefined>): string | null {
  if (env.ISSUE_FILER === "0") return null;
  return env.BROKER_REPORTER_FUNCTION_NAME || null;
}
