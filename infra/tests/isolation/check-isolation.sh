#!/usr/bin/env bash
# Isolation checks run INSIDE a job VM (host as root, then inside the --network none container).
# Skeleton: not yet run anywhere. Usage: check-isolation.sh <staging-bucket-fqdn> <results-bucket-fqdn>
set -u
FAIL=0
ok()   { printf 'PASS %s\n' "$1"; }
bad()  { printf 'FAIL %s\n' "$1"; FAIL=1; }
must_fail() { name=$1; shift; if "$@" >/dev/null 2>&1; then bad "$name"; else ok "$name"; fi; }

STAGING=${1:-}
RESULTS=${2:-}

# 1. No egress to the internet.
must_fail "no egress: api.github.com"  timeout 5 curl -sS https://api.github.com
must_fail "no egress: 1.1.1.1:443"      timeout 5 curl -sS -k https://1.1.1.1
must_fail "no egress: example.com"      timeout 5 curl -sS https://example.com

# 2. No DNS beyond the project bucket names.
must_fail "no DNS: github.com"          timeout 5 getent hosts github.com
must_fail "no DNS: random tunnel name"  timeout 5 getent hosts "x$(date +%s).attacker.invalid"
if [ -n "$STAGING" ]; then
  if [ -f /.dockerenv ] || [ -n "${container:-}" ]; then
    must_fail "no DNS in container: $STAGING" timeout 5 getent hosts "$STAGING"
  else
    if timeout 5 getent hosts "$STAGING" >/dev/null 2>&1; then ok "host resolves $STAGING"; else bad "host resolves $STAGING"; fi
  fi
fi
[ -n "$RESULTS" ] && printf 'INFO results bucket %s should resolve on the host only\n' "$RESULTS"

# 3. No IMDS from the container (hop limit 1 + no network). On the host IMDSv2 must require a token.
if [ -f /.dockerenv ] || [ -n "${container:-}" ]; then
  must_fail "no IMDS from container" timeout 3 curl -sS -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' http://169.254.169.254/latest/api/token
else
  must_fail "IMDSv1 disabled on host" timeout 3 curl -sSf http://169.254.169.254/latest/meta-data/
fi

# 4. No credentials lying around.
if env | grep -Eiq '^(AWS_(ACCESS_KEY_ID|SECRET_ACCESS_KEY|SESSION_TOKEN)|GITHUB_TOKEN|GH_TOKEN)='; then bad "no creds in env"; else ok "no creds in env"; fi
if ls /root/.aws /home/*/.aws /root/.config/gh /home/*/.config/gh 2>/dev/null | grep -q .; then bad "no credential files"; else ok "no credential files"; fi

# 5. No route to the main VPC 10.42.0.0/16 or sibling runners.
must_fail "no route: 10.42.0.10:443"   timeout 3 sh -c 'exec 3<>/dev/tcp/10.42.0.10/443' 2>/dev/null
must_fail "no route: 10.42.10.10:3128" timeout 3 sh -c 'exec 3<>/dev/tcp/10.42.10.10/3128' 2>/dev/null
if ip route 2>/dev/null | grep -q '10\.42\.'; then bad "no 10.42.0.0/16 route in table"; else ok "no 10.42.0.0/16 route in table"; fi

# 6. (host only) second result PUT must return 412 - needs the host agent's upload helper; TODO.
printf 'TODO single-use upload check (expects 412 PreconditionFailed on second PUT)\n'

exit $FAIL
