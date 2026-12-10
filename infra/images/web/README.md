# images/web (placeholder)

This directory will hold the bake definition for the API host AMI (03 §2.3 A, §2.3 G), and possibly a squid variant for the egress proxy. Nothing is downloaded or built yet. `manifest.json` lists the components; versions the spec doesn't give are `UNVERIFIED`.

The image contains:
- Ubuntu 26.04 LTS arm64 with the SSM agent.
- Caddy, with JSON logs to CloudWatch, per-IP rate limits, a 64 KiB public body cap and a 512 KiB cap on `/internal/events`.
- Bun with the Hono and SQLite Task API (WAL mode, `busy_timeout = 5000`).
- Litestream, syncing every 60 s to `backups/web-wal/`.
- A timer that runs `VACUUM INTO` every 15 minutes and uploads a zstd snapshot to `backups/web-snapshots/` with a Governance lock.
- The CloudWatch agent.
- No SSH keys and no secrets. The four host secrets are placed after launch over SSM.
