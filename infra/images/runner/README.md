# images/runner (placeholder)

This directory will hold the bake definition for the runner AMI used by job and checker VMs (03 §2.3 B "Image & SquashFS toolchains", "Image supply chain"). Nothing is downloaded or built yet. `manifest.json` lists the pins; every hash in it is `UNVERIFIED` until the first bake.

Rules:
- The bake runs on a temporary VM in the bake subnet, never in the runner VPC and never on the admin box (C4).
- It starts from the Canonical AMI owned by `099720109477`, Ubuntu 26.04.
- The base AMI must stay under 3 GiB. It carries rootless Docker or Podman, and the bake verifies cgroup v2 delegation (`Delegate=cpu cpuset io memory pids`).
- It bakes in the host agent, which applies the user-data container limits and never unpacks tarballs on the host, plus nftables DNS rate-limiting.
- Phase 7 toolchains ship as zstd SquashFS images under `toolchains/` in the staging bucket, not in the AMI:
  - Lean 4 v4.36.0 and Mathlib built from source.
  - Rocq 9.2 and SSProve, built from the pinned Nix flake and nixpkgs, without CompCert or VST.
  - The per-baseline crosstest implementations.
- Container images are pinned by digest. Every bake writes a hash manifest, which goes into the infra PR for review.
- Later subdirectories `lean/`, `rocq/` and `crosstest/` will hold the Dockerfiles (03 §4.2).
