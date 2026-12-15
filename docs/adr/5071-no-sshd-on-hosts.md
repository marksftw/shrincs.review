# 5071 — No sshd on the API host and the egress proxy

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A ("no port 22"), §3.2; launch runbook phase 1 exit criteria

## Context
The stock Ubuntu 24.04 server AMI ships openssh-server and socket-activates it: `ssh.socket` listens on :22 from
boot even though no key pair is set and no security group admits port 22. The operator saw `:22` in `ss -ltn` on
the API host. Disabling only `ssh.service` is not enough on 24.04: `ssh.socket` starts it on the first connection.

## Options considered
1. Purge openssh-server. Needs apt at bootcmd time (before the proxy is ready) or leaves a window.
2. Mask `ssh.socket` and `ssh.service` in bootcmd (every boot), before network services settle.
3. Security groups only (already true). Does not meet "no port 22" on the host.

## Decision
Option 2 on both hosts: bootcmd runs `systemctl disable --now ssh.socket ssh.service; systemctl mask ssh.socket
ssh.service`. `boot/check-no-ssh.sh` (installed as `/usr/local/sbin/shrincs-check-no-ssh` on both hosts) is the
phase-exit evidence: PASS when `ss -Hltn 'sport = :22'` is empty and both units are masked. First boot runs it.

## Consequences
- Admin access stays SSM Session Manager only (unchanged).
- Runner images (`infra/images/runner`) are out of scope here; check them the same way when the image is built.
- An existing API host keeps sshd until replaced or fixed in place over SSM (commands in the session report).
