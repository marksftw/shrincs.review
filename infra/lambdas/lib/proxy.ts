// Egress-proxy support for Lambdas in a VPC subnet with no internet route (03 §2.3 C "Network"; owner decision:
// private hosts reach the internet only through the egress proxy allow-list).
//
// Node's global fetch and the AWS SDK ignore HTTPS_PROXY, so both are wired explicitly:
// - fetch: undici's own `fetch` with an undici `ProxyAgent` dispatcher. The fetch and the dispatcher come from the same
//   pinned undici package, so there is no version skew with the copy bundled in Node.
// - AWS SDK v3: a `NodeHttpHandler` whose https agent is an `HttpsProxyAgent`, which tunnels with CONNECT.
// `NO_PROXY` / `no_proxy` (comma list; `*`, `host`, `.suffix` or `suffix`) bypasses the proxy, for example for
// DynamoDB/S3 reached through gateway endpoints.
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { HttpsProxyAgent } from "https-proxy-agent";
import { fetch as undiciFetch, ProxyAgent, type RequestInit as UndiciInit } from "undici";
import type { FetchLike } from "./ports.ts";

export interface ProxyConfig {
  url: string;
  noProxy: string[];
}

type EnvLike = Record<string, string | undefined>;

/** HTTPS_PROXY (or https_proxy) as a validated http(s) URL, or null when no proxy is configured. */
export function proxyConfig(env: EnvLike = process.env): ProxyConfig | null {
  const raw = env.HTTPS_PROXY || env.https_proxy || "";
  if (!raw) return null;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error("HTTPS_PROXY: not a URL");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("HTTPS_PROXY: must be an http(s) URL");
  const noProxy = (env.NO_PROXY || env.no_proxy || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return { url: u.toString(), noProxy };
}

/** True when `host` must be reached directly (NO_PROXY match). */
export function bypassesProxy(cfg: ProxyConfig, host: string): boolean {
  const h = host.toLowerCase().replace(/:\d+$/, "");
  return cfg.noProxy.some((p) => p === "*" || h === p.replace(/^\./, "") || h.endsWith(p.startsWith(".") ? p : `.${p}`));
}

/** A fetch that sends every request through the proxy (except NO_PROXY hosts). Without a proxy: global fetch. */
export function proxiedFetch(cfg: ProxyConfig | null, direct: FetchLike = (u, i) => fetch(u, i)): FetchLike {
  if (!cfg) return direct;
  const dispatcher = new ProxyAgent(cfg.url);
  return async (input, init) => {
    if (bypassesProxy(cfg, new URL(input).host)) return direct(input, init);
    const r = await undiciFetch(input, { ...(init as UndiciInit), dispatcher });
    return r as unknown as Response;
  };
}

/** SDK request handler for a client whose endpoint is `host`; undefined (SDK default) when not proxied. */
export function sdkRequestHandler(cfg: ProxyConfig | null, host: string): NodeHttpHandler | undefined {
  if (!cfg || bypassesProxy(cfg, host)) return undefined;
  return new NodeHttpHandler({ httpsAgent: new HttpsProxyAgent(cfg.url, { keepAlive: true }) });
}

/** Standard regional endpoint host for an SDK client, used for NO_PROXY decisions. */
export const awsHost = (endpointPrefix: string, region: string): string => `${endpointPrefix}.${region}.amazonaws.com`;
