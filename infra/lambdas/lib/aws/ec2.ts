// EC2 adapter for Compute (job VMs, 03 §2.3 B). RunInstances always uses a launch template and tags both the
// instance and its volumes at create (the dispatcher's IAM requires request tags; `shrincs:role=job`).
import { DescribeInstancesCommand, EC2Client, RunInstancesCommand, TerminateInstancesCommand, type _InstanceType } from "@aws-sdk/client-ec2";
import type { Compute, InstanceInfo, RunInstancesInput } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

export class Ec2Compute implements Compute {
  constructor(private readonly client: SdkClient = new EC2Client({})) {}

  async runInstance(input: RunInstancesInput): Promise<string> {
    if (!input.launchTemplate.id && !input.launchTemplate.name) throw new Error("ec2: launch template id or name required");
    const ni = input.networkInterface;
    if (ni && input.subnetId) throw new Error("ec2: subnetId and networkInterface are mutually exclusive");
    if (ni && (!ni.subnetId || ni.securityGroupIds.length === 0)) throw new Error("ec2: networkInterface needs a subnet and security groups");
    const Tags = Object.entries(input.tags).map(([Key, Value]) => ({ Key, Value }));
    const r = await this.client.send(new RunInstancesCommand({
      MinCount: 1,
      MaxCount: 1,
      LaunchTemplate: { LaunchTemplateId: input.launchTemplate.id, LaunchTemplateName: input.launchTemplate.name, Version: input.launchTemplate.version ?? "$Default" },
      SubnetId: input.subnetId,
      NetworkInterfaces: ni
        ? [{ DeviceIndex: 0, SubnetId: ni.subnetId, Groups: ni.securityGroupIds, AssociatePublicIpAddress: false, DeleteOnTermination: true }]
        : undefined,
      InstanceType: input.instanceType as _InstanceType | undefined,
      InstanceMarketOptions: input.market === "spot" ? { MarketType: "spot", SpotOptions: { SpotInstanceType: "one-time", InstanceInterruptionBehavior: "terminate" } } : undefined,
      InstanceInitiatedShutdownBehavior: "terminate",
      UserData: input.userData === undefined ? undefined : Buffer.from(input.userData, "utf8").toString("base64"),
      ClientToken: input.clientToken,
      TagSpecifications: [{ ResourceType: "instance", Tags }, { ResourceType: "volume", Tags }],
    }));
    const id = (r.Instances as { InstanceId?: string }[] | undefined)?.[0]?.InstanceId;
    if (!id) throw new Error("ec2: RunInstances returned no instance");
    return id;
  }

  async terminate(instanceIds: string[]): Promise<void> {
    if (instanceIds.length === 0) return;
    await this.client.send(new TerminateInstancesCommand({ InstanceIds: instanceIds }));
  }

  async describe(q: { ids?: string[]; tags?: Record<string, string>; states?: string[] }): Promise<InstanceInfo[]> {
    const Filters = [
      ...Object.entries(q.tags ?? {}).map(([k, v]) => ({ Name: `tag:${k}`, Values: [v] })),
      ...(q.states?.length ? [{ Name: "instance-state-name", Values: q.states }] : []),
    ];
    const out: InstanceInfo[] = [];
    let NextToken: string | undefined;
    do {
      const r = await this.client.send(new DescribeInstancesCommand({ InstanceIds: q.ids, Filters: Filters.length ? Filters : undefined, NextToken }));
      for (const res of (r.Reservations ?? []) as { Instances?: Record<string, any>[] }[]) {
        for (const i of res.Instances ?? []) {
          const tags: Record<string, string> = {};
          for (const t of (i.Tags ?? []) as { Key?: string; Value?: string }[]) if (t.Key) tags[t.Key] = t.Value ?? "";
          out.push({ id: String(i.InstanceId), state: String(i.State?.Name ?? "unknown"), launchTime: i.LaunchTime as Date | undefined, tags, privateIp: i.PrivateIpAddress as string | undefined });
        }
      }
      NextToken = r.NextToken as string | undefined;
    } while (NextToken);
    return out;
  }
}
