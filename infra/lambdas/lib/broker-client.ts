// TokenSource backed by the caller's own broker Lambda (`BROKER_FUNCTION_NAME`, 03 §2.3 D "where keys live" step 3).
// The caller sends no scope: the broker's scope is fixed by its own configuration. The token is reused until
// 5 minutes before `expires_at` (the broker itself caches for 50 minutes).
import type { FunctionInvoker, TokenSource } from "./ports.ts";

export interface BrokerToken {
  token: string;
  expires_at: string;
  permissions: Record<string, string>;
}

export class BrokerTokenSource implements TokenSource {
  private cached: BrokerToken | undefined;
  private pending: Promise<BrokerToken> | undefined;

  constructor(
    private readonly invoker: FunctionInvoker,
    private readonly functionName: string,
    private readonly now: () => number = Date.now,
    private readonly marginMs = 5 * 60_000,
  ) {}

  async token(): Promise<string> {
    return (await this.get()).token;
  }

  /** Full broker answer (token, expiry, granted permissions). */
  async get(): Promise<BrokerToken> {
    const c = this.cached;
    if (c && Date.parse(c.expires_at) - this.marginMs > this.now()) return c;
    if (!this.pending) {
      this.pending = (async () => {
        const r = await this.invoker.invoke<BrokerToken>(this.functionName, { action: "token" });
        if (!r || typeof r.token !== "string" || !r.token || typeof r.expires_at !== "string") throw new Error("broker: malformed token response");
        this.cached = r;
        return r;
      })().finally(() => {
        this.pending = undefined;
      });
    }
    return this.pending;
  }

  /** Forget the cached token (e.g. after a 401). */
  invalidate(): void {
    this.cached = undefined;
  }
}

/** A fixed token (tests, or a JWT minted once per call inside the broker). */
export class StaticTokenSource implements TokenSource {
  constructor(private readonly value: string | (() => Promise<string>)) {}
  async token(): Promise<string> {
    return typeof this.value === "string" ? this.value : this.value();
  }
}

/** No credentials: GitHub requests go out unauthenticated (public repository after the launch flip). */
export class AnonymousTokenSource {
  async token(): Promise<string> {
    return "";
  }
}
