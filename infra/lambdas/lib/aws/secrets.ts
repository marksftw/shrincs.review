// Secrets Manager adapter for SecretStore, with an in-memory cache (default TTL 5 minutes) so a warm
// Lambda does not call Secrets Manager per request. Values are never logged.
import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import { systemClock, type Clock, type SecretStore } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

export class CachedSecretStore implements SecretStore {
  private readonly cache = new Map<string, { value: string; at: number }>();
  private readonly inflight = new Map<string, Promise<string>>();

  constructor(
    private readonly client: SdkClient = new SecretsManagerClient({}),
    private readonly ttlMs = 5 * 60_000,
    private readonly clock: Clock = systemClock,
  ) {}

  async getString(arn: string): Promise<string> {
    const now = this.clock.now().getTime();
    const hit = this.cache.get(arn);
    if (hit && now - hit.at < this.ttlMs) return hit.value;
    const pending = this.inflight.get(arn);
    if (pending) return pending;
    const p = (async () => {
      const r = await this.client.send(new GetSecretValueCommand({ SecretId: arn }));
      const v = typeof r.SecretString === "string" ? r.SecretString : r.SecretBinary ? Buffer.from(r.SecretBinary as Uint8Array).toString("utf8") : "";
      if (!v) throw new Error(`secret ${arn} is empty`);
      this.cache.set(arn, { value: v, at: this.clock.now().getTime() });
      return v;
    })();
    this.inflight.set(arn, p);
    try {
      return await p;
    } finally {
      this.inflight.delete(arn);
    }
  }

  /** Drop cached values (e.g. after a 401 that suggests rotation). */
  clear(arn?: string): void {
    if (arn) this.cache.delete(arn);
    else this.cache.clear();
  }
}
