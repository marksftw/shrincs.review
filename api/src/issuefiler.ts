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
/** Hard budget for the whole filing path (broker invoke, duplicate search, create or comment); CloudFront's origin timeout is 30 s. */
export const ISSUE_FILING_BUDGET_MS = 8_000;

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

/**
 * Proxy for `url` from HTTPS_PROXY / https_proxy, unless NO_PROXY / no_proxy matches the host (exact, `.suffix`
 * or `suffix` domain match, `*` for all). The API host has no direct egress (ADR 0034): every outbound call must
 * name the proxy. Returns undefined for a direct connection.
 */
export function proxyFor(url: string, env: Record<string, string | undefined>): string | undefined {
  const proxy = env.HTTPS_PROXY || env.https_proxy;
  if (!proxy) return undefined;
  const host = new URL(url).hostname.toLowerCase();
  const no = (env.NO_PROXY || env.no_proxy || "").split(",").map((e) => e.trim().toLowerCase().replace(/:\d+$/, "")).filter(Boolean);
  for (const e of no) {
    if (e === "*") return undefined;
    const d = e.replace(/^\*?\./, "");
    if (host === d || host.endsWith(`.${d}`)) return undefined;
  }
  return proxy;
}

/**
 * Request handler for the AWS SDK. The default NodeHttpHandler ignores HTTPS_PROXY, so on the API host the invoke
 * tried a direct connection and hung (production, 2026-12-11). FetchHttpHandler with a customFetch hands Bun's
 * fetch an explicit `proxy` chosen per request from the env.
 */
export async function awsRequestHandler(env: Record<string, string | undefined>, requestTimeout = ISSUE_FILER_TIMEOUT_MS) {
  const { FetchHttpHandler } = await import("@smithy/fetch-http-handler");
  const customFetch = ((input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const proxy = proxyFor(url, env);
    return fetch(input, proxy ? ({ ...init, proxy } as RequestInit) : init);
  }) as typeof fetch;
  return new FetchHttpHandler({ requestTimeout, customFetch });
}

/** Lambda invoker for the API host (instance role; reaches lambda.<region>.amazonaws.com through the egress proxy). */
export async function lambdaInvoker(env: Record<string, string | undefined> = process.env): Promise<Invoker> {
  const { LambdaClient, InvokeCommand } = await import("@aws-sdk/client-lambda");
  const client = new LambdaClient({ requestHandler: await awsRequestHandler(env), maxAttempts: 1 });
  return {
    async invoke(functionName, payload) {
      const r = await client.send(new InvokeCommand({ FunctionName: functionName, InvocationType: "RequestResponse", Payload: Buffer.from(JSON.stringify(payload ?? {})) }));
      const text = r.Payload ? Buffer.from(r.Payload).toString("utf8") : "";
      if (r.FunctionError) throw new Error(`${functionName}: ${r.FunctionError}`);
      return text ? JSON.parse(text) : undefined;
    },
  };
}

/**
 * Read credential for public GitHub queries by login (Recheck tier, ADR 4004 amendment): the installation token of
 * `broker-reporter`, cached until 5 minutes before it expires. The API host already may invoke that broker and
 * holds no App key and no long-lived GitHub token (03 §2.1 principle 2). The query reads public data only; the
 * token's `issues: write` scope on the content repository is not used. Throws when the broker gives no token.
 */
export function brokerReadToken(invoker: Invoker, functionName: string, now: () => number = Date.now): () => Promise<string> {
  let cached: { token: string; expires: number } | undefined;
  return async () => {
    if (cached && cached.expires - 5 * 60_000 > now()) return cached.token;
    const r = (await invoker.invoke(functionName, { action: "token" })) as Partial<BrokerToken> | null;
    const expires = typeof r?.expires_at === "string" ? Date.parse(r.expires_at) : NaN;
    if (!r || typeof r.token !== "string" || !r.token || !Number.isFinite(expires)) throw new Error("broker-reporter: malformed token response");
    cached = { token: r.token, expires };
    return cached.token;
  };
}

/** On unless ISSUE_FILER=0; needs BROKER_REPORTER_FUNCTION_NAME. Tests build the app without it (createApp). */
export function issueFilerEnabled(env: Record<string, string | undefined>): string | null {
  if (env.ISSUE_FILER === "0") return null;
  return env.BROKER_REPORTER_FUNCTION_NAME || null;
}
