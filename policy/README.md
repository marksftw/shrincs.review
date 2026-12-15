# policy/

Versioned, machine-readable policy. Every value here is a published rule (REQ-547, REQ-603, REQ-5101).
Changing any file in this directory is a platform PR that needs maintainer approval (REQ-323, REQ-701)
and, for rules that drive derived state, triggers recomputation (REQ-312).

| File | Governs | Spec |
|---|---|---|
| `quorum.yaml` | Outcome rule for findings and reviewed objects | §5.11, REQ-1108, REQ-908 |
| `severity.yaml` | Severity scale and scope rules | §3.5, REQ-323 |
| `points.yaml` | Centipoint ledger values | §9.2 |
| `tiers.yaml` | Tier bar and per-tier limits | §2.3 |
| `leases.yaml` | Lease TTLs, heartbeats, extensions, grace, hoarding rules | §3.1.2, §5.6, REQ-216 |
| `rates.yaml` | API rate limits, backoff and the published runner job quota | §6.4, REQ-602, ADR 4005 |
| `throughput.yaml` | Named throughput profiles: higher per-person capacity limits, assigned in `governance/throughput.yaml`; never quorum, points or eligibility | ADR 0020 |
| `dispatch.yaml` | Next-task ordering | REQ-543, REQ-546 |
| `paths.yaml` | Allowed paths per task kind | REQ-563, REQ-771 |
| `labels.yaml` | GitHub label namespaces | §7.4 |
| `link-types.yaml` | Knowledge-graph link types and allowed ends | §11.3, REQ-1101, REQ-1103 |
| `content-lint.yaml` | Content lint and allow-listed hosts | REQ-576, REQ-1218 |
| `quotes.yaml` | Quotation limits | REQ-314 |

The Task API reads `policy/` and `governance/` when it starts: a merged change takes effect at the next API release
or restart. Expiry dates in `governance/throughput.yaml` need no restart; they are checked when each limit is read.
