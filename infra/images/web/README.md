# images/web (placeholder: no baked image)

Owner decision (session 2, ADR 5001): the API host and the egress proxy boot **stock Ubuntu 24.04 LTS arm64** from Canonical (owner `099720109477`), found by `data.aws_ami.ubuntu` in `envs/prod` or set with `ubuntu_ami_id`. Nothing is baked for them. Everything host-specific comes from cloud-init (`modules/web-host/cloud-init.yaml.tftpl`, `modules/egress-proxy/cloud-init.yaml.tftpl`) and from the API host release artifact.

**API host release artifact contract** (built by another work package, uploaded by the operator):
- Location: `s3://<artifacts bucket>/releases/api-host/<version>.tar.gz`; its sha256 is the root variable `api_release_sha256`.
- Contents: `install.sh` (idempotent, run as root, reads `/etc/shrincs/api.env`), the systemd units, a Litestream config (WAL to `backups/web-wal/`, no deletes: the bucket lifecycle expires objects), the bun binary for linux-arm64 and the bundled API.
- The API listens on `PORT` (default 8080) on `HOST=0.0.0.0`; CloudFront reaches it over HTTP through the VPC origin.
- Secret values are fetched at runtime from Secrets Manager (ARNs in `api.env`) through the egress proxy (`HTTPS_PROXY`); S3 is reached directly through the gateway endpoint (`NO_PROXY`).
- The 15-minute `VACUUM INTO` snapshots go to `backups/web-snapshots/` with a 30-day Governance Object Lock; the exports go to `s3://<site bucket>/data/api/`.

`manifest.json` lists these inputs.
