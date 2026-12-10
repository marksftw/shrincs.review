# modules/network

Builds the two project VPCs. There is no peering between them or with the default VPC (where the admin box lives).

- **Main VPC `10.42.0.0/16`**. It has two `/24` public subnets for the web host and the egress proxy, a private orchestrator `/24` (routes: `local` plus the S3 gateway endpoint), and a public bake `/24` used only while an AMI bake runs.
- **Runner VPC `shrincs-runners` `10.43.0.0/16`**. It has two private `/20` subnets. There is no IGW, no NAT and no peering. The only routes are `local` and the S3 gateway endpoint, whose policy allows only the staging and results buckets.
- **Route 53 Resolver DNS Firewall** on the runner VPC. It allows only `<bucket>.s3.<region>.amazonaws.com` for the runner buckets and blocks every other name with NXDOMAIN. It fails closed.
- The default SGs in both VPCs are emptied, so they have no rules.

Implements: 03 §2.1 principles 3 and 5, §2.3 B (Network & DNS Firewall), §3.1 (placement), §3.3. Requirements: REQ-1307 (single-use isolated runners), G16, R5. Threats: T-16, T-17, A-04.

The exact `/24` offsets inside `10.42.0.0/16` and the AZ choice are marked `# UNVERIFIED`; the spec gives only sizes. The host-level nftables DNS rate-limiting (03 §2.3 B) is part of the runner AMI, not this module.
