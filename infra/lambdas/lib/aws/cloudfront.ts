// CloudFront adapter for Cdn (site-deployer: invalidations only).
import { CloudFrontClient, CreateInvalidationCommand } from "@aws-sdk/client-cloudfront";
import { randomUUID } from "node:crypto";
import type { Cdn } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

export class CloudFrontCdn implements Cdn {
  constructor(private readonly client: SdkClient = new CloudFrontClient({})) {}

  async invalidate(distributionId: string, paths: string[], callerReference: string = randomUUID()): Promise<string> {
    if (paths.length === 0) throw new Error("cloudfront: no paths");
    for (const p of paths) if (!p.startsWith("/")) throw new Error(`cloudfront: path must start with / (${JSON.stringify(p)})`);
    const r = await this.client.send(new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: { CallerReference: callerReference, Paths: { Quantity: paths.length, Items: paths } },
    }));
    return String(r.Invalidation?.Id ?? "");
  }
}
