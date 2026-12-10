# modules/egress-proxy

This is the orchestrator's only route to the internet. It is a `t4g.nano` (`standard` credits, 8 GiB encrypted, IMDSv2 with hop 1, SSM-only role) running squid as a CONNECT-only forward proxy. It accepts port 3128 only from the orchestrator SG, and it allows only the exact hosts in [`allowlist.txt`](allowlist.txt):

`api.github.com`, `api.openai.com`, `api.anthropic.com`, `bedrock-runtime.us-east-1.amazonaws.com`, `secretsmanager.us-east-1.amazonaws.com`, `lambda.us-east-1.amazonaws.com`, `logs.us-east-1.amazonaws.com`, `shrincs.review` and `staging.shrincs.review`.

`github.com`, `raw.githubusercontent.com` and `gist.github.com` are deliberately absent, so the orchestrator can't fetch arbitrary repos or pages. A change to the list is an infra PR, which needs CODEOWNERS approval.

Implements: 03 §2.1 principle 5 (no NAT, no Network Firewall), §2.3 C (Network), §3.2 (egress proxy row). Threats: T-19, T-20, A-01, A-10.

Phase 1 exit test: the proxy blocks `github.com` and any host not on the list, and allows `api.github.com` plus the LLM and AWS endpoints. The isolation of the proxy host itself is verified by hand; see `infra/tests/isolation/README.md`.

The proxy matches on the CONNECT host and does not inspect TLS. Whether it should also check SNI (03 §3.2 says "SNI/CONNECT") is left open (UNVERIFIED).
