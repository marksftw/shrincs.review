// GitHub access goes only through this interface (sign-in App 0: device flow + web flow, no repo permissions).
// The production implementation talks to github.com; tests use a fake.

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
  /** Public contribution counts (commits, PRs, issues, reviews) keyed by calendar month "YYYY-MM". */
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
  /** Public data for a known login (Recheck tier), using the sign-in App's own zero-permission credential. */
  fetchUser(login: string, from: Date, to: Date): Promise<Viewer>;
}

/** Production client against github.com (sign-in App 0). Not exercised in tests (no network). */
export class HttpGitHubClient implements GitHubClient {
  constructor(private readonly clientId: string, private readonly clientSecret: string, private readonly callbackUrl: string, private readonly appToken: string | null = null) {}

  async startDeviceFlow(): Promise<DeviceFlowStart> {
    const r = await fetch("https://github.com/login/device/code", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: this.clientId }),
    });
    if (!r.ok) throw new Error(`device start ${r.status}`);
    return (await r.json()) as DeviceFlowStart;
  }

  async pollDeviceFlow(deviceCode: string): Promise<DeviceFlowPoll> {
    const r = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: this.clientId, device_code: deviceCode, grant_type: "urn:ietf:params:oauth:grant-type:device_code" }),
    });
    const j = (await r.json()) as { access_token?: string; error?: string; interval?: number };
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
    const r = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: this.clientId, client_secret: this.clientSecret, code, redirect_uri: this.callbackUrl }),
    });
    const j = (await r.json()) as { access_token?: string };
    return j.access_token ? { token: j.access_token } : null;
  }

  async fetchUser(login: string, from: Date, to: Date): Promise<Viewer> {
    if (!this.appToken) throw new Error("no app credential configured for public user queries");
    return this.query(this.appToken, "user(login: $login)", from, to, login);
  }

  async fetchViewer(token: string, from: Date, to: Date): Promise<Viewer> {
    return this.query(token, "viewer", from, to);
  }

  private async query(token: string, root: string, from: Date, to: Date, login?: string): Promise<Viewer> {
    const vars = login ? "$login: String!, " : "";
    const query = `query(${vars}$from: DateTime!, $to: DateTime!) { u: ${root} { databaseId login createdAt
      contributionsCollection(from: $from, to: $to) { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`;
    const r = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login, from: from.toISOString(), to: to.toISOString() } }),
    });
    if (!r.ok) throw new Error(`graphql ${r.status}`);
    const j = (await r.json()) as {
      data: { u: { databaseId: number; login: string; createdAt: string; contributionsCollection: { contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] } } } };
    };
    const v = j.data.u;
    const byMonth: Record<string, number> = {};
    for (const w of v.contributionsCollection.contributionCalendar.weeks) {
      for (const d of w.contributionDays) {
        if (d.contributionCount > 0) byMonth[d.date.slice(0, 7)] = (byMonth[d.date.slice(0, 7)] ?? 0) + d.contributionCount;
      }
    }
    return { databaseId: v.databaseId, login: v.login, createdAt: v.createdAt, contributionsByMonth: byMonth };
  }
}
