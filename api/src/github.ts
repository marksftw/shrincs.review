// GitHub access goes only through this interface (sign-in App 0: device flow + web flow, no repo permissions).
// The production implementation talks to github.com; tests use a fake.
import { ApiError } from "./util.ts";

export interface DeviceFlowStart {
  device_code: string;
  user_code: string;
  verification_uri: string;
  interval: number; // seconds
  expires_in: number; // seconds
}

export type DeviceFlowPoll =
  | { status: "pending" }
  | { status: "slow_down"; interval: number }
  | { status: "denied" }
  | { status: "expired" }
  | { status: "ok"; token: string };

export interface Viewer {
  databaseId: number;
  login: string;
  createdAt: string; // ISO
  /**
   * Public contribution counts (commits, PRs, issues, reviews) keyed by calendar month "YYYY-MM". Stored and shown as
   * tier inputs; since tiers-3 they do not gate entry (only the account age does, policy/tiers.yaml `entry_bar`).
   */
  contributionsByMonth: Record<string, number>;
}

export interface GitHubClient {
  startDeviceFlow(): Promise<DeviceFlowStart>;
  pollDeviceFlow(deviceCode: string): Promise<DeviceFlowPoll>;
  /** Browser web flow (maintainers, badge confirmations): authorize URL for a given state value. */
  webAuthorizeUrl(state: string): string;
  exchangeWebCode(code: string): Promise<{ token: string } | null>;
  /** GraphQL viewer query with contributionsCollection over the given window. The token is discarded after. */
  fetchViewer(token: string, from: Date, to: Date): Promise<Viewer>;
  /** Public data for a known login (Recheck tier), with a server-side read credential and no user token (ADR 4004). */
  fetchUser(login: string, from: Date, to: Date): Promise<Viewer>;
}

export const GITHUB_TIMEOUT_MS = 10_000;

/**
 * Credential for public reads by login (Recheck tier): a fixed token, or a function that returns a current one
 * (in production a short-lived installation token from `broker-reporter`; ADR 4004 amendment).
 */
export type ReadCredential = string | (() => Promise<string>);

/** Production client against github.com (sign-in App 0). */
export class HttpGitHubClient implements GitHubClient {
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
    private readonly callbackUrl: string,
    private readonly appToken: ReadCredential | null = null,
    opts: { timeoutMs?: number; fetch?: typeof fetch } = {},
  ) {
    this.timeoutMs = opts.timeoutMs ?? GITHUB_TIMEOUT_MS;
    this.fetchFn = opts.fetch ?? fetch;
  }

  private async postJson<T>(url: string, headers: Record<string, string>, body: unknown, label: string): Promise<T> {
    let r: Response;
    try {
      r = await this.fetchFn(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (e) {
      const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
      throw new ApiError("unavailable", timedOut ? `github-${label}-timeout` : `github-${label}-network`);
    }
    if (!r.ok) throw new ApiError("unavailable", `github-${label}-${r.status}`);
    let parsed: unknown;
    try {
      parsed = await r.json();
    } catch (e) {
      const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
      throw new ApiError("unavailable", timedOut ? `github-${label}-timeout` : `github-${label}-invalid-json`);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new ApiError("unavailable", `github-${label}-invalid-json`);
    }
    return parsed as T;
  }

  async startDeviceFlow(): Promise<DeviceFlowStart> {
    return this.postJson<DeviceFlowStart>(
      "https://github.com/login/device/code",
      { Accept: "application/json", "Content-Type": "application/json" },
      { client_id: this.clientId },
      "device-start",
    );
  }

  async pollDeviceFlow(deviceCode: string): Promise<DeviceFlowPoll> {
    const j = await this.postJson<{ access_token?: string; error?: string; interval?: number }>(
      "https://github.com/login/oauth/access_token",
      { Accept: "application/json", "Content-Type": "application/json" },
      { client_id: this.clientId, device_code: deviceCode, grant_type: "urn:ietf:params:oauth:grant-type:device_code" },
      "device-poll",
    );
    if (j.access_token) return { status: "ok", token: j.access_token };
    if (j.error === "authorization_pending") return { status: "pending" };
    if (j.error === "slow_down") return { status: "slow_down", interval: j.interval ?? 10 };
    if (j.error === "access_denied") return { status: "denied" };
    return { status: "expired" };
  }

  webAuthorizeUrl(state: string): string {
    const u = new URL("https://github.com/login/oauth/authorize");
    u.searchParams.set("client_id", this.clientId);
    u.searchParams.set("redirect_uri", this.callbackUrl);
    u.searchParams.set("state", state);
    return u.toString();
  }

  async exchangeWebCode(code: string): Promise<{ token: string } | null> {
    const j = await this.postJson<{ access_token?: string }>(
      "https://github.com/login/oauth/access_token",
      { Accept: "application/json", "Content-Type": "application/json" },
      { client_id: this.clientId, client_secret: this.clientSecret, code, redirect_uri: this.callbackUrl },
      "oauth-exchange",
    );
    return j.access_token ? { token: j.access_token } : null;
  }

  async fetchUser(login: string, from: Date, to: Date): Promise<Viewer> {
    if (!this.appToken) throw new ApiError("unavailable", "github-app-credential-unconfigured");
    let token: string;
    try {
      token = typeof this.appToken === "string" ? this.appToken : await this.appToken();
    } catch {
      // The broker did not answer or returned no token; nothing is known about the login.
      throw new ApiError("unavailable", "github-app-credential-unavailable");
    }
    if (!token) throw new ApiError("unavailable", "github-app-credential-unavailable");
    return this.query(token, "user(login: $login)", from, to, login);
  }

  async fetchViewer(token: string, from: Date, to: Date): Promise<Viewer> {
    return this.query(token, "viewer", from, to);
  }

  private async query(token: string, root: string, from: Date, to: Date, login?: string): Promise<Viewer> {
    const vars = login ? "$login: String!, " : "";
    const query = `query(${vars}$from: DateTime!, $to: DateTime!) { u: ${root} { databaseId login createdAt
      contributionsCollection(from: $from, to: $to) { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`;
    const j = await this.postJson<{
      errors?: { type?: string; message?: string }[];
      data?: { u?: { databaseId: number; login: string; createdAt: string; contributionsCollection?: { contributionCalendar?: { weeks?: { contributionDays?: { date: string; contributionCount: number }[] }[] } } } };
    }>(
      "https://api.github.com/graphql",
      { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      { query, variables: { login, from: from.toISOString(), to: to.toISOString() } },
      "graphql",
    );
    if (j.errors?.length) {
      if (login && j.errors.some((e) => e.type === "NOT_FOUND")) {
        throw new ApiError("invalid-input", "login-not-found");
      }
      throw new ApiError("unavailable", "github-graphql-errors");
    }
    const v = j.data?.u;
    const weeks = v?.contributionsCollection?.contributionCalendar?.weeks;
    if (!v || !Array.isArray(weeks)) throw new ApiError("unavailable", "github-graphql-empty");
    const byMonth: Record<string, number> = {};
    for (const w of weeks) {
      for (const d of w.contributionDays ?? []) {
        if (d.contributionCount > 0) byMonth[d.date.slice(0, 7)] = (byMonth[d.date.slice(0, 7)] ?? 0) + d.contributionCount;
      }
    }
    return { databaseId: v.databaseId, login: v.login, createdAt: v.createdAt, contributionsByMonth: byMonth };
  }
}
