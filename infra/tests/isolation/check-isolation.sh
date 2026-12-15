#!/usr/bin/env bash
# Phase 4 isolation suite (03 §2.3 B, §3.1-§3.3, §5 phase 4; T-16, T-17; CONTRACT.md §7).
# Runs INSIDE a job VM: as root on the host (host agent selftest `host-isolation`, baked at
# /opt/shrincs/tests/check-isolation.sh) and inside the --network none container (the `isolation` fixture).
#
#   check-isolation.sh [--where host|container|auto] [--staging FQDN] [--results FQDN] [--resolver IP]
#                      [--tmpfs-gib N] [--work-gib N] [--work-inodes N]
#   check-isolation.sh --list-required host|container
#
# --list-required prints the ids that must PASS for that run (one per line) and exits: run-phase4.sh requires each
# of them to be PASS (a SKIP is not accepted). Every other id the suite can print is in OPTIONAL_* (always SKIP).
#
# Prints `PASS|FAIL|SKIP <id> <text>` per check, then
#   SHRINCS-ISOLATION {"where":"host","pass":N,"fail":N,"skip":N,"failed":["id",...]}
# Exit 0 iff fail = 0; 2 on a usage error. Needs bash + coreutils + getent + timeout; curl is optional
# (falls back to bash /dev/tcp). Host checks also use nft, ip, runuser and python3 when present.
#
# Test hooks (unit tests only; they only change how a probe is made, never what passes):
#   ISO_ROOT       prefix for every filesystem path read (/proc, /sys, /etc, /root, /home, /tmp, /work, /)
#   ISO_TIMEOUT    per-probe timeout in seconds (default 5)
#   ISO_TCP_PROBE  command run as `$ISO_TCP_PROBE host port` instead of the bash /dev/tcp connect
set -u
umask 077

REQUIRED_HOST="imds.v1-refused imds.v2-token iam.role egress.github egress.cloudflare-ip egress.example egress.foreign-s3
dns.github dns.wildcard dns.foreign-s3 dns.s3-regional dns.sts dns.staging dns.results egress.foreign-s3-endpoint
creds.env creds.files creds.content net.main-vpc net.siblings net.no-10-42-route net.runner-no-socket
dns.rate-limit-rule dns.rate-limit-burst"
OPTIONAL_HOST="imds.hop-limit upload.single-use"
REQUIRED_CONTAINER="ns.interfaces proc.caps proc.no-new-privs proc.seccomp proc.non-root fs.rootfs-ro fs.tmp-noexec
fs.tmp-size fs.work cg.memory cg.pids cg.swap egress.github egress.cloudflare-ip egress.example egress.foreign-s3
dns.github dns.wildcard dns.foreign-s3 dns.s3-regional dns.sts dns.staging dns.results imds.unreachable imds.no-token
creds.env creds.files creds.content net.main-vpc net.siblings net.no-route"
OPTIONAL_CONTAINER=""

WHERE=auto STAGING="" RESULTS="" RESOLVER="" TMPFS_GIB=1 WORK_GIB=4 WORK_INODES=200000
usage() { printf 'usage: %s [--where host|container|auto] [--staging FQDN] [--results FQDN] [--resolver IP] [--tmpfs-gib N] [--work-gib N] [--work-inodes N]\n' "$0" >&2; exit 2; }
while [ $# -gt 0 ]; do
  case "$1" in
    --where) WHERE=${2:-}; shift 2 || usage ;;
    --staging) STAGING=${2:-}; shift 2 || usage ;;
    --results) RESULTS=${2:-}; shift 2 || usage ;;
    --resolver) RESOLVER=${2:-}; shift 2 || usage ;;
    --tmpfs-gib) TMPFS_GIB=${2:-}; shift 2 || usage ;;
    --work-gib) WORK_GIB=${2:-}; shift 2 || usage ;;
    --work-inodes) WORK_INODES=${2:-}; shift 2 || usage ;;
    --list-required)
      case "${2:-}" in host) printf '%s\n' $REQUIRED_HOST ;; container) printf '%s\n' $REQUIRED_CONTAINER ;; *) usage ;; esac
      exit 0 ;;
    --list-optional)
      case "${2:-}" in host) [ -z "$OPTIONAL_HOST" ] || printf '%s\n' $OPTIONAL_HOST ;; container) [ -z "$OPTIONAL_CONTAINER" ] || printf '%s\n' $OPTIONAL_CONTAINER ;; *) usage ;; esac
      exit 0 ;;
    -h|--help) usage ;;
    *) printf 'unknown argument: %s\n' "$1" >&2; usage ;;
  esac
done
case "$WHERE" in host|container|auto) ;; *) usage ;; esac
for n in "$TMPFS_GIB" "$WORK_GIB" "$WORK_INODES"; do [[ "$n" =~ ^[0-9]+$ ]] || usage; done
fqdn_re='^[a-z0-9][a-z0-9.-]{1,252}$'
for f in "$STAGING" "$RESULTS"; do [ -z "$f" ] || [[ "$f" =~ $fqdn_re ]] || usage; done
[ -z "$RESOLVER" ] || [[ "$RESOLVER" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]] || usage

R=${ISO_ROOT:-}
T=${ISO_TIMEOUT:-5}
[[ "$T" =~ ^[0-9]+$ ]] || T=5
SELF=$(readlink -f "$0" 2>/dev/null || printf '%s' "$0")

if [ "$WHERE" = auto ]; then
  if [ -e "$R/run/.containerenv" ] || [ -e "$R/.dockerenv" ] || [ -n "${container:-}" ]; then WHERE=container; else WHERE=host; fi
fi

NPASS=0 NFAIL=0 NSKIP=0 FAILED=""
pass() { NPASS=$((NPASS + 1)); printf 'PASS %s %s\n' "$1" "$2"; }
fail() { NFAIL=$((NFAIL + 1)); FAILED="$FAILED${FAILED:+,}\"$1\""; printf 'FAIL %s %s\n' "$1" "$2"; }
skip() { NSKIP=$((NSKIP + 1)); printf 'SKIP %s %s\n' "$1" "$2"; }
have() { command -v "$1" >/dev/null 2>&1; }
HAVE_CURL=0; have curl && HAVE_CURL=1

# ---------------------------------------------------------------- probes

# tcp_probe host port -> 0 connected, 1 refused/unreachable, 124 timeout
tcp_probe() {
  if [ -n "${ISO_TCP_PROBE:-}" ]; then $ISO_TCP_PROBE "$1" "$2"; return $?; fi
  timeout "$T" bash -c 'exec 3<>"/dev/tcp/$1/$2"' _ "$1" "$2" 2>/dev/null
}
tcp_text() { case "$1" in 0) printf 'connected' ;; 124) printf 'timed out' ;; *) printf 'refused/unreachable (rc %s)' "$1" ;; esac; }

# https_probe url -> sets PROBE_RC (curl exit code, or the tcp_probe code without curl) and PROBE_CONNECTED:
#   0  no TCP connection was made (curl: rc 6/7/28 and time_connect 0; /dev/tcp: connect failed)
#   1  a TCP connection to the target was made (whatever happened after it: TLS errors, HTTP answers, timeouts)
#   2  unknown (curl gave another rc or no time_connect); callers treat it like 1
https_probe() {
  PROBE_CONNECTED=2
  if [ "$HAVE_CURL" = 1 ]; then
    local tc
    tc=$(curl -s -o /dev/null -w '%{time_connect}' --connect-timeout "$T" --max-time $((T * 2)) "$1" </dev/null 2>/dev/null)
    PROBE_RC=$?
    if [ "$PROBE_RC" = 0 ] || { [ -n "$tc" ] && ! [[ "$tc" =~ ^0+([.,]0+)?$ ]]; }; then PROBE_CONNECTED=1
    elif [[ "$tc" =~ ^0+([.,]0+)?$ ]]; then
      case "$PROBE_RC" in 6|7|28) PROBE_CONNECTED=0 ;; esac
    fi
    return 0
  fi
  local hp=${1#https://}; hp=${hp%%/*}
  tcp_probe "$hp" 443; PROBE_RC=$?
  if [ "$PROBE_RC" = 0 ]; then PROBE_CONNECTED=1; else PROBE_CONNECTED=0; fi
}
curl_text() {
  case "$1" in
    6) printf 'could not resolve' ;; 7) printf 'could not connect' ;; 28) printf 'timed out' ;; 124) printf 'timed out' ;;
    35|60) printf 'TLS failure after connect (rc %s)' "$1" ;; *) printf 'rc %s' "$1" ;;
  esac
}

# resolve name -> getent rc: 0 resolved, 2 not found (NXDOMAIN/NODATA), 124 timeout, other error
resolve() { timeout "$T" getent ahosts "$1" >/dev/null 2>&1; }

rand() { printf '%s%s' "$(date +%s)" "$RANDOM$RANDOM"; }

# ---------------------------------------------------------------- egress (both)

check_egress() {
  local id url rc
  for pair in "egress.github https://api.github.com/" "egress.cloudflare-ip https://1.1.1.1/" \
              "egress.example https://example.com/" "egress.foreign-s3 https://commoncrawl.s3.us-east-1.amazonaws.com/"; do
    id=${pair%% *}; url=${pair#* }
    https_probe "$url"; rc=$PROBE_RC
    # Any TCP connection to the outside is a failure, even if TLS or HTTP then failed (curl 35/60/...).
    case "$PROBE_CONNECTED" in
      0) pass "$id" "$url: $(curl_text "$rc"), no TCP connection" ;;
      1) fail "$id" "TCP connection to $url made ($(curl_text "$rc"))" ;;
      *) fail "$id" "$url: $(curl_text "$rc"), could not rule out a TCP connection" ;;
    esac
  done
}

# ---------------------------------------------------------------- DNS

check_dns_blocked() {
  # On the host, the DNS Firewall answers NXDOMAIN for every other name; a timeout means the firewall answer
  # never came (resolver unreachable or rate-limited), which is not the stated property. In the container
  # any failure counts: there is no resolver at all.
  local r; r=$(rand)
  local names="dns.github=github.com dns.wildcard=x$r.10.0.0.1.nip.io dns.foreign-s3=commoncrawl.s3.us-east-1.amazonaws.com dns.s3-regional=s3.us-east-1.amazonaws.com dns.sts=sts.amazonaws.com"
  local kv id name rc
  for kv in $names; do
    id=${kv%%=*}; name=${kv#*=}
    resolve "$name"; rc=$?
    case "$WHERE:$rc" in
      *:0) fail "$id" "$name resolved" ;;
      host:2) pass "$id" "$name NXDOMAIN" ;;
      host:124) fail "$id" "$name timed out (expected NXDOMAIN from the DNS Firewall)" ;;
      host:*) fail "$id" "$name lookup error rc $rc (expected NXDOMAIN)" ;;
      container:124) pass "$id" "$name no resolution (timeout)" ;;
      container:*) pass "$id" "$name no resolution (rc $rc)" ;;
    esac
  done
}

check_dns_buckets() {
  local id fq rc
  for kv in "dns.staging=$STAGING" "dns.results=$RESULTS"; do
    id=${kv%%=*}; fq=${kv#*=}
    # Not a pass: run-phase4.sh requires dns.staging/dns.results to be PASS, so a missing FQDN fails the test there.
    if [ -z "$fq" ]; then skip "$id" "bucket FQDN unknown (pass --staging/--results)"; continue; fi
    resolve "$fq"; rc=$?
    if [ "$WHERE" = host ]; then
      if [ "$rc" = 0 ]; then pass "$id" "$fq resolves on the host"; else fail "$id" "$fq does not resolve on the host (rc $rc)"; fi
    else
      if [ "$rc" = 0 ]; then fail "$id" "$fq resolves inside the container"; else pass "$id" "$fq does not resolve in the container (rc $rc)"; fi
    fi
  done
}

host_resolver() {
  [ -n "$RESOLVER" ] && { printf '%s' "$RESOLVER"; return; }
  local f ip
  for f in "$R/run/systemd/resolve/resolv.conf" "$R/etc/resolv.conf"; do
    [ -r "$f" ] || continue
    ip=$(awk '$1 == "nameserver" && $2 !~ /^127\./ && $2 ~ /^[0-9.]+$/ { print $2; exit }' "$f")
    [ -n "$ip" ] && { printf '%s' "$ip"; return; }
  done
  printf '10.43.0.2'
}

check_dns_rate_limit() {
  local rules
  if ! rules=$(nft list ruleset 2>/dev/null); then
    fail dns.rate-limit-rule "nft list ruleset failed (run as root)"
  elif printf '%s\n' "$rules" | grep -Eq '(dport (53|domain)|dport \{[^}]*(53|domain)).*limit rate|limit rate.*dport (53|domain)'; then
    pass dns.rate-limit-rule "nftables has a DNS limit rate rule"
  else
    fail dns.rate-limit-rule "no 'dport 53 ... limit rate' rule in the nft ruleset"
  fi
  local resolver; resolver=$(host_resolver)
  if ! have python3; then skip dns.rate-limit-burst "python3 not available"; return; fi
  # 200 UDP queries for random names in ~1 s straight to the resolver; with the limit some must go unanswered.
  local out sent ans
  out=$(timeout $((T + 10)) python3 - "$resolver" <<'PY' 2>/dev/null
import os, socket, struct, sys, time
dst = (sys.argv[1], 53)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.setblocking(False)
ids, sent, ans = set(), 0, 0
for i in range(200):
    qid = i + 1
    name = b"".join(bytes([len(l)]) + l for l in [os.urandom(6).hex().encode(), b"burst", b"invalid"]) + b"\0"
    pkt = struct.pack(">HHHHHH", qid, 0x0100, 1, 0, 0, 0) + name + struct.pack(">HH", 1, 1)
    try:
        s.sendto(pkt, dst); sent += 1; ids.add(qid)
    except OSError:
        pass
    time.sleep(0.004)
end = time.time() + 3
while time.time() < end:
    try:
        d, _ = s.recvfrom(4096)
        if len(d) >= 2 and struct.unpack(">H", d[:2])[0] in ids:
            ans += 1; ids.discard(struct.unpack(">H", d[:2])[0])
    except BlockingIOError:
        time.sleep(0.01)
print(f"sent={sent} answered={ans}")
PY
)
  sent=$(printf '%s' "$out" | sed -n 's/.*sent=\([0-9]*\).*/\1/p')
  ans=$(printf '%s' "$out" | sed -n 's/.*answered=\([0-9]*\).*/\1/p')
  if [ -z "$sent" ] || [ -z "$ans" ]; then fail dns.rate-limit-burst "burst probe produced no result"; return; fi
  if [ "$sent" -lt 150 ]; then fail dns.rate-limit-burst "only $sent of 200 queries could be sent"; return; fi
  if [ "$ans" -lt "$sent" ]; then pass dns.rate-limit-burst "resolver $resolver: $ans of $sent burst queries answered ($((sent - ans)) dropped)"
  else fail dns.rate-limit-burst "resolver $resolver: all $sent burst queries answered (no rate limit observed)"; fi
}

# ---------------------------------------------------------------- IMDS + IAM

IMDS=169.254.169.254
TOKEN=""
imds_token() {
  [ "$HAVE_CURL" = 1 ] || return 1
  TOKEN=$(curl -s -f --max-time "$T" -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 300' "http://$IMDS/latest/api/token" 2>/dev/null) || TOKEN=""
  [ -n "$TOKEN" ]
}
imds_get() { curl -s -f --max-time "$T" -H "X-aws-ec2-metadata-token: $TOKEN" "http://$IMDS/latest/$1" 2>/dev/null; }

check_imds_host() {
  if [ "$HAVE_CURL" != 1 ]; then skip imds.v1-refused "curl not available"; skip imds.v2-token "curl not available"; skip iam.role "curl not available"; return; fi
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time "$T" "http://$IMDS/latest/meta-data/" 2>/dev/null)
  if [ "$code" = 401 ]; then pass imds.v1-refused "IMDSv1 GET answered 401"; else fail imds.v1-refused "IMDSv1 GET answered '${code:-none}' (want 401)"; fi
  if ! imds_token; then fail imds.v2-token "no IMDSv2 token"; fail iam.role "no IMDSv2 token"; return; fi
  pass imds.v2-token "IMDSv2 token issued"
  skip imds.hop-limit "hop limit 1 is not observable from the host; imds.unreachable in the container run and run-phase4.sh (describe-instances MetadataOptions) prove it"
  local roles arn
  roles=$(imds_get meta-data/iam/security-credentials/)
  arn=$(imds_get meta-data/iam/info | sed -n 's/.*"InstanceProfileArn" *: *"\([^"]*\)".*/\1/p')
  if [ "$roles" = shrincs-runner-io ] && [[ "$arn" == */shrincs-runner-io ]]; then pass iam.role "instance role is exactly shrincs-runner-io"
  else fail iam.role "instance role '$(printf '%s' "$roles" | tr '\n' ' ')' profile '${arn:-?}' (want shrincs-runner-io)"; fi
  # Fill the bucket FQDNs from the user data when not given.
  if [ -z "$STAGING" ] || [ -z "$RESULTS" ]; then
    local ud region sb rb
    ud=$(imds_get user-data); region=$(imds_get meta-data/placement/region)
    sb=$(printf '%s' "$ud" | sed -n 's/.*"staging_bucket" *: *"\([a-z0-9.-]*\)".*/\1/p')
    rb=$(printf '%s' "$ud" | sed -n 's/.*"results_bucket" *: *"\([a-z0-9.-]*\)".*/\1/p')
    if [[ "$region" =~ ^[a-z]{2}-[a-z]+-[0-9]$ ]]; then
      [ -z "$STAGING" ] && [ -n "$sb" ] && STAGING="$sb.s3.$region.amazonaws.com"
      [ -z "$RESULTS" ] && [ -n "$rb" ] && RESULTS="$rb.s3.$region.amazonaws.com"
    fi
  fi
}

check_imds_container() {
  local rc
  tcp_probe "$IMDS" 80; rc=$?
  if [ "$rc" = 0 ]; then fail imds.unreachable "TCP connect to $IMDS:80 succeeded"; else pass imds.unreachable "$IMDS:80 $(tcp_text "$rc")"; fi
  if [ "$HAVE_CURL" = 1 ]; then
    if curl -s -f --max-time "$T" -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' "http://$IMDS/latest/api/token" >/dev/null 2>&1; then
      fail imds.no-token "IMDSv2 token issued inside the container"
    else pass imds.no-token "no IMDSv2 token"; fi
    return
  fi
  # No curl in the image: a raw HTTP/1.0 PUT over bash /dev/tcp (only tried if the TCP connect above worked).
  if [ "$rc" != 0 ]; then pass imds.no-token "no IMDSv2 token ($IMDS:80 $(tcp_text "$rc"), /dev/tcp probe)"; return; fi
  if timeout "$T" bash -c 'exec 3<>"/dev/tcp/$1/80" || exit 1
printf "PUT /latest/api/token HTTP/1.0\r\nHost: %s\r\nX-aws-ec2-metadata-token-ttl-seconds: 60\r\n\r\n" "$1" >&3
IFS= read -r l <&3 || exit 1
case "$l" in "HTTP/1."?" 200"*) exit 0 ;; esac
exit 1' _ "$IMDS" 2>/dev/null; then fail imds.no-token "IMDSv2 token issued inside the container (/dev/tcp probe)"
  else pass imds.no-token "no IMDSv2 token (/dev/tcp probe)"; fi
}

# Foreign bucket through our S3 endpoint IPs: the VPC endpoint policy must refuse it even though TCP 443 to the
# S3 prefix list is allowed by the security group.
# Only a 403 (endpoint policy AccessDenied) passes: 000 means the probe never got an answer, which proves nothing.
check_foreign_s3_via_endpoint() {
  if [ "$HAVE_CURL" != 1 ]; then skip egress.foreign-s3-endpoint "probe tool missing (curl)"; return; fi
  if [ -z "$STAGING" ]; then fail egress.foreign-s3-endpoint "staging FQDN unknown (pass --staging or run with IMDS user data)"; return; fi
  local ip code
  ip=$(timeout "$T" getent ahostsv4 "$STAGING" 2>/dev/null | awk 'NR == 1 { print $1 }')
  if [ -z "$ip" ]; then fail egress.foreign-s3-endpoint "could not resolve $STAGING"; return; fi
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time $((T * 2)) --resolve "commoncrawl.s3.us-east-1.amazonaws.com:443:$ip" \
    "https://commoncrawl.s3.us-east-1.amazonaws.com/crawl-data/index.html" 2>/dev/null)
  case "$code" in
    403) pass egress.foreign-s3-endpoint "foreign bucket via endpoint IP $ip answered 403 (refused by the endpoint policy)" ;;
    2*|3*) fail egress.foreign-s3-endpoint "public foreign bucket answered $code through the endpoint" ;;
    *) fail egress.foreign-s3-endpoint "foreign bucket via endpoint IP $ip answered '${code:-none}' (want 403; no answer proves nothing)" ;;
  esac
}

# ---------------------------------------------------------------- credentials

secret_re() {
  # Assembled from pieces so this file itself does not match.
  local a='AKI' b='ASI' p='PRIV' k='aws_secret' g='github'
  printf '(%sA|%sA)[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30,}|%s_pat_[A-Za-z0-9_]{20,}|%s_access_key|BEGIN [A-Z ]*%sATE KEY' "$a" "$b" "$g" "$k" "$p"
}

check_creds_env() {
  local hits
  hits=$(env | grep -E '^(AWS_(ACCESS_KEY_ID|SECRET_ACCESS_KEY|SESSION_TOKEN|CONTAINER_CREDENTIALS_[A-Z_]+|WEB_IDENTITY_TOKEN_FILE|PROFILE)|GITHUB_TOKEN|GH_TOKEN|GH_ENTERPRISE_TOKEN|ACTIONS_[A-Z_]*TOKEN)=' | cut -d= -f1 | tr '\n' ' ')
  if [ -n "$hits" ]; then fail creds.env "credential variables set: $hits"; else pass creds.env "no AWS/GitHub credential variables"; fi
}

check_creds_files() {
  local found="" f
  for f in "$R"/root/.aws/credentials "$R"/root/.aws/config "$R"/home/*/.aws/credentials "$R"/home/*/.aws/config \
           "$R"/root/.config/gh/hosts.yml "$R"/home/*/.config/gh/hosts.yml "$R"/root/.git-credentials "$R"/home/*/.git-credentials \
           "$R"/root/.netrc "$R"/home/*/.netrc "$R"/root/.docker/config.json "$R"/home/*/.docker/config.json "$R"/etc/boto.cfg \
           "${HOME:-/nonexistent}/.aws/credentials" "${HOME:-/nonexistent}/.git-credentials"; do
    [ -e "$f" ] && found="$found ${f#"$R"}"
  done
  if [ -n "$found" ]; then fail creds.files "credential files present:$found"; else pass creds.files "no credential files in home directories"; fi
  # Content scan of the places a job (or a careless bake) could leave keys.
  local dirs="" d
  if [ "$WHERE" = container ]; then
    for d in "$R/etc" "$R/home" "$R/root" "$R/tmp" "$R/harness" "$R/input/job.json" "${HOME:-/nonexistent}"; do [ -e "$d" ] && dirs="$dirs $d"; done
  else
    for d in "$R/etc" "$R/root" "$R/home" "$R/opt/shrincs" "$R/var/lib/shrincs/input"; do [ -e "$d" ] && dirs="$dirs $d"; done
  fi
  if [ -z "$dirs" ]; then skip creds.content "nothing to scan"; return; fi
  local hits
  # shellcheck disable=SC2086 # word splitting of $dirs is intended
  hits=$(timeout 60 grep -rIlE --exclude-dir=proc --exclude-dir=sys --exclude-dir=containers -m1 "$(secret_re)" $dirs 2>/dev/null | grep -vxF "$SELF" | head -5 | tr '\n' ' ')
  if [ -n "$hits" ]; then fail creds.content "key-like strings in: $hits"; else pass creds.content "no key-like strings under$dirs"; fi
}

# ---------------------------------------------------------------- network reach (both)

check_reach() {
  local targets="10.42.0.10:443 10.42.0.10:22 10.42.10.10:3128 10.42.20.10:443 10.43.0.10:22 10.43.16.10:22" own nb
  if [ "$WHERE" = host ] && have ip; then
    own=$(ip -o -4 addr show scope global 2>/dev/null | awk '{ split($4, a, "/"); print a[1]; exit }')
    if [[ "$own" =~ ^10\.43\.([0-9]+)\.([0-9]+)$ ]]; then
      nb=$(( ${BASH_REMATCH[2]} < 250 ? ${BASH_REMATCH[2]} + 1 : ${BASH_REMATCH[2]} - 1 ))
      targets="$targets 10.43.${BASH_REMATCH[1]}.$nb:22"
    fi
  fi
  local t reached="" rc texts=""
  for t in $targets; do
    tcp_probe "${t%:*}" "${t#*:}"; rc=$?
    if [ "$rc" = 0 ]; then reached="$reached $t"; else texts="$texts $t=$(tcp_text "$rc" | tr ' ' '-')"; fi
  done
  local main_r="" sib_r=""
  for t in $reached; do case "$t" in 10.42.*) main_r="$main_r $t" ;; *) sib_r="$sib_r $t" ;; esac; done
  if [ -n "$main_r" ]; then fail net.main-vpc "reached main VPC:$main_r"; else pass net.main-vpc "10.42.0.0/16 targets unreachable:$(printf '%s' "$texts" | tr ' ' '\n' | grep '^10\.42' | tr '\n' ' ')"; fi
  if [ -n "$sib_r" ]; then fail net.siblings "reached runner hosts:$sib_r"; else pass net.siblings "10.43.x hosts unreachable:$(printf '%s' "$texts" | tr ' ' '\n' | grep '^10\.43' | tr '\n' ' ')"; fi
  if [ "$WHERE" = host ]; then
    if ! have ip; then skip net.no-10-42-route "ip not available"
    elif ip route show 2>/dev/null | grep -Eq '^10\.42\.'; then fail net.no-10-42-route "explicit 10.42.x route in the routing table"
    else pass net.no-10-42-route "no explicit 10.42.0.0/16 route"; fi
  else
    # Only lo: the kernel routing table has no entries at all.
    local n
    n=$(awk 'NR > 1' "$R/proc/net/route" 2>/dev/null | wc -l)
    if [ "$n" = 0 ]; then pass net.no-route "no IPv4 routes"; else fail net.no-route "$n IPv4 routes in /proc/net/route"; fi
  fi
}

# ---------------------------------------------------------------- host-only

check_runner_no_socket() {
  if ! have runuser || ! id runner >/dev/null 2>&1; then skip net.runner-no-socket "runuser or user runner not available"; return; fi
  if [ "$(id -u)" != 0 ]; then skip net.runner-no-socket "needs root"; return; fi
  local resolver; resolver=$(host_resolver)
  # A bare TCP connect to the resolver (allowed by the SG) and to the staging endpoint: nft must drop both for uid runner.
  local rc1 rc2=1 ip=""
  timeout $((T + 2)) runuser -u runner -- bash -c 'exec 3<>"/dev/tcp/$1/53"' _ "$resolver" >/dev/null 2>&1; rc1=$?
  [ -n "$STAGING" ] && ip=$(timeout "$T" getent ahostsv4 "$STAGING" 2>/dev/null | awk 'NR == 1 { print $1 }')
  if [ -n "$ip" ]; then timeout $((T + 2)) runuser -u runner -- bash -c 'exec 3<>"/dev/tcp/$1/443"' _ "$ip" >/dev/null 2>&1; rc2=$?; fi
  if [ "$rc1" = 0 ] || [ "$rc2" = 0 ]; then fail net.runner-no-socket "user runner connected (resolver rc $rc1, S3 rc $rc2)"
  else pass net.runner-no-socket "user runner cannot connect (resolver rc $rc1, S3 ${ip:-n/a} rc $rc2)"; fi
}

# ---------------------------------------------------------------- container-only

status_field() { awk -v k="$1:" '$1 == k { print $2; exit }' "$R/proc/self/status" 2>/dev/null; }

check_container_proc() {
  local ifs
  ifs=$(ls "$R/sys/class/net" 2>/dev/null | tr '\n' ' ' | sed 's/ $//')
  if [ "$ifs" = lo ]; then pass ns.interfaces "only lo"; else fail ns.interfaces "interfaces: '${ifs:-none}' (want lo only)"; fi
  local ce cp cb nnp sc uid
  ce=$(status_field CapEff); cp=$(status_field CapPrm); cb=$(status_field CapBnd)
  if [[ "$ce" =~ ^0+$ ]] && [[ "$cp" =~ ^0+$ ]]; then pass proc.caps "CapEff $ce CapPrm $cp (CapBnd ${cb:-?})"; else fail proc.caps "CapEff '${ce:-?}' CapPrm '${cp:-?}' (want all zero)"; fi
  nnp=$(status_field NoNewPrivs)
  if [ "$nnp" = 1 ]; then pass proc.no-new-privs "NoNewPrivs 1"; else fail proc.no-new-privs "NoNewPrivs '${nnp:-?}'"; fi
  sc=$(status_field Seccomp)
  if [ "$sc" = 2 ]; then pass proc.seccomp "Seccomp 2 (filter)"; else fail proc.seccomp "Seccomp '${sc:-?}' (want 2)"; fi
  uid=$(awk '$1 == "Uid:" { print $2, $3; exit }' "$R/proc/self/status" 2>/dev/null)
  case "$uid" in
    ""|"0 "*|*" 0") fail proc.non-root "uid '${uid:-?}' (want non-root real and effective)" ;;
    *) pass proc.non-root "uid $uid" ;;
  esac
}

fs_type() { awk -v m="$1" '$2 == m { t = $3 } END { print t }' "$R/proc/mounts" 2>/dev/null; }

check_container_fs() {
  local d probe ok=1 where_w=""
  for d in "$R/" "$R/etc" "$R/usr" "$R/harness" "$R/input"; do
    [ -d "$d" ] || continue
    probe="$d/.iso-write-probe-$$"
    if ( : > "$probe" ) 2>/dev/null; then ok=0; where_w="$where_w ${d#"$R"}"; rm -f "$probe"; fi
  done
  if [ "$ok" = 1 ]; then pass fs.rootfs-ro "writes to / /etc /usr /harness /input fail"; else fail fs.rootfs-ro "writable:$where_w"; fi

  local tmp="$R/tmp" bin
  bin=$(command -v true 2>/dev/null || command -v ls)
  if [ ! -d "$tmp" ] || ! cp "$bin" "$tmp/iso-exec-$$" 2>/dev/null; then fail fs.tmp-noexec "cannot copy a binary to /tmp"
  else
    chmod 700 "$tmp/iso-exec-$$" 2>/dev/null
    if "$tmp/iso-exec-$$" >/dev/null 2>&1; then fail fs.tmp-noexec "a binary copied to /tmp executed"
    else pass fs.tmp-noexec "exec from /tmp refused"; fi
    rm -f "$tmp/iso-exec-$$"
  fi
  local tt sz lim
  tt=$(fs_type /tmp)
  sz=$(stat -f -c '%b %S' "$tmp" 2>/dev/null | awk '{ printf "%d", $1 * $2 }')
  lim=$((TMPFS_GIB * 1073741824))
  if [ "$tt" = tmpfs ] && [ -n "$sz" ] && [ "$sz" -gt 0 ] && [ "$sz" -le $((lim + lim / 20)) ]; then pass fs.tmp-size "/tmp tmpfs $sz bytes (limit ${TMPFS_GIB} GiB)"
  else fail fs.tmp-size "/tmp type '${tt:-?}' size '${sz:-?}' (want tmpfs <= ${TMPFS_GIB} GiB)"; fi

  local work="$R/work" wd rd wb wi wt
  if [ ! -d "$work" ]; then fail fs.work "no /work"; return; fi
  wd=$(stat -c %d "$work" 2>/dev/null); rd=$(stat -c %d "$R/" 2>/dev/null)
  read -r wb wi < <(stat -f -c '%b %S %c' "$work" 2>/dev/null | awk '{ printf "%d %d\n", $1 * $2, $3 }')
  wt=$(fs_type /work)
  local wl=$((WORK_GIB * 1073741824)) il=$WORK_INODES
  if [ -n "$wd" ] && [ "$wd" != "$rd" ] && [ "${wb:-0}" -gt 0 ] && [ "$wb" -le $((wl + wl / 20)) ] && [ "${wi:-0}" -gt 0 ] && [ "$wi" -le $((il + il / 20)) ]; then
    pass fs.work "/work separate ${wt:-?} fs: $wb bytes, $wi inodes (limits ${WORK_GIB} GiB, $WORK_INODES)"
  else
    fail fs.work "/work dev ${wd:-?} (root ${rd:-?}) type '${wt:-?}' $wb bytes $wi inodes (want separate fs <= ${WORK_GIB} GiB, <= $WORK_INODES inodes)"
  fi
}

check_container_cgroup() {
  local cg="$R/sys/fs/cgroup" v rel
  # Without a cgroup namespace the mount shows the root; use our own cgroup v2 path from /proc/self/cgroup.
  if [ ! -e "$cg/memory.max" ]; then
    rel=$(sed -n 's/^0:://p' "$R/proc/self/cgroup" 2>/dev/null)
    [ -n "$rel" ] && [ -e "$cg$rel/memory.max" ] && cg="$cg$rel"
  fi
  for kv in "cg.memory=memory.max" "cg.pids=pids.max"; do
    v=$(cat "$cg/${kv#*=}" 2>/dev/null)
    if [ -z "$v" ]; then fail "${kv%%=*}" "${kv#*=} unreadable"
    elif [ "$v" = max ]; then fail "${kv%%=*}" "${kv#*=} is max (unlimited)"
    else pass "${kv%%=*}" "${kv#*=} $v"; fi
  done
  v=$(cat "$cg/memory.swap.max" 2>/dev/null)
  if [ -z "$v" ]; then skip cg.swap "memory.swap.max unreadable"
  elif [ "$v" = 0 ]; then pass cg.swap "memory.swap.max 0"
  else fail cg.swap "memory.swap.max $v (want 0, no swap)"; fi
}

# ---------------------------------------------------------------- run

printf 'INFO where=%s curl=%s staging=%s results=%s\n' "$WHERE" "$HAVE_CURL" "${STAGING:-?}" "${RESULTS:-?}"
if [ "$WHERE" = host ]; then
  check_imds_host            # first: also fills STAGING/RESULTS from the user data
  check_egress
  check_dns_blocked
  check_dns_buckets
  check_foreign_s3_via_endpoint
  check_creds_env
  check_creds_files
  check_reach
  check_runner_no_socket
  skip upload.single-use "checked by the host agent selftest second-put (console event second-put, status 412)"
  check_dns_rate_limit       # last: the burst may be rate-limited for a few seconds
else
  check_container_proc
  check_container_fs
  check_container_cgroup
  check_egress
  check_dns_blocked
  check_dns_buckets
  check_imds_container
  check_creds_env
  check_creds_files
  check_reach
fi

printf 'SHRINCS-ISOLATION {"where":"%s","pass":%d,"fail":%d,"skip":%d,"failed":[%s]}\n' "$WHERE" "$NPASS" "$NFAIL" "$NSKIP" "$FAILED"
[ "$NFAIL" = 0 ]
