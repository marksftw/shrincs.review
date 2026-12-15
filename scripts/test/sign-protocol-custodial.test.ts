// scripts/maintainer/sign-protocol-custodial.sh (ADR 0028) with stubbed aws, minisign, git, bun and stat: nothing
// touches AWS or GitHub, and nothing real is signed.
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..", "..");
const SECRET_M = "untrusted comment: minisign encrypted secret key\nRWQAAEIyAAAA-FAKE-MINISIGN-SECRET-zzz";
const SECRET_S = "-----BEGIN OPENSSH PRIVATE KEY-----\nFAKE-SSH-SECRET-yyy\n-----END OPENSSH PRIVATE KEY-----";

function setup() {
  const d = mkdtempSync(join(tmpdir(), "custodial-"));
  const repo = join(d, "repo"), bin = join(d, "bin"), shm = join(d, "shm"), log = join(d, "calls.log");
  for (const p of [join(repo, "scripts/maintainer"), join(repo, "protocol/versions"), bin, shm]) mkdirSync(p, { recursive: true });
  copyFileSync(join(root, "scripts/maintainer/sign-protocol-custodial.sh"), join(repo, "scripts/maintainer/sign-protocol-custodial.sh"));
  for (const f of ["protocol/signing-keys.json", "protocol/allowed_signers", "protocol/versions/protocol-v0.3.0.txt"]) copyFileSync(join(root, f), join(repo, f));
  writeFileSync(join(repo, "protocol/versions/protocol-v0.3.1.txt"), "SHRINCS.REVIEW AGENT PROTOCOL\nVersion: 0.3.1\nDate: 2026-12-12\n\n  minisign key\n     with key ID EB9481D5488883E6, published as protocol/shrincs-protocol.pub\n\nPART 0. X\n");
  // A text that names the retired key, for the text/key guard (0.3.0 itself names the custodial key since session 12b).
  writeFileSync(join(repo, "protocol/versions/protocol-v0.2.9.txt"), "SHRINCS.REVIEW AGENT PROTOCOL\nVersion: 0.2.9\nDate: 2026-12-12\n\n  minisign key\n     with key ID C1DA24EE77117EA2, published as protocol/shrincs-protocol.pub\n\nPART 0. X\n");
  const stub = (name: string, body: string) => { writeFileSync(join(bin, name), `#!/usr/bin/env bash\n${body}\n`); chmodSync(join(bin, name), 0o755); };
  stub("aws", `echo "aws $*" >> "${log}"; case "$*" in *minisign-secret*) printf '%s\\n' '${SECRET_M.replace(/\n/g, "\\n")}' | sed 's/\\\\n/\\n/g';; *tag-ssh-secret*) printf '%s\\n' '${SECRET_S.replace(/\n/g, "\\n")}' | sed 's/\\\\n/\\n/g';; esac`);
  stub("minisign", `echo "minisign $*" >> "${log}"`);
  stub("git", `echo "git $*" >> "${log}"`);
  stub("stat", `echo "\${STAT_FS:-tmpfs}"`);
  // bun stands in for `bun run sign-protocol`: record args, git env and whether the key files hold the secrets.
  stub("bun", `key=""; prev=""; for a in "$@"; do [ "$prev" = --key ] && key="$a"; prev="$a"; done
echo "bun $*" >> "${log}"
echo "env $GIT_CONFIG_COUNT $GIT_CONFIG_KEY_0=$GIT_CONFIG_VALUE_0 $GIT_CONFIG_KEY_2=$GIT_CONFIG_VALUE_2" >> "${log}"
[ -n "$(find "$key" "$GIT_CONFIG_VALUE_1" -perm 600)" ] && echo "keymode 600" >> "${log}"
grep -q FAKE-MINISIGN "$key" && echo "minisign-key-present" >> "${log}"
grep -q FAKE-SSH "$GIT_CONFIG_VALUE_1" && echo "ssh-key-present" >> "${log}"
exit \${BUN_RC:-0}`);
  const run = (args: string[], env: Record<string, string> = {}) => {
    const r = spawnSync("bash", [join(repo, "scripts/maintainer/sign-protocol-custodial.sh"), ...args], {
      encoding: "utf8",
      env: { PATH: `${bin}:/usr/bin:/bin`, HOME: d, SIGN_TMPFS: shm, ...env },
    });
    return { code: r.status, out: r.stdout + r.stderr, log: existsSync(log) ? readFileSync(log, "utf8") : "" };
  };
  return { run, shm };
}

describe("sign-protocol-custodial.sh", () => {
  it("refuses under CI and touches nothing", () => {
    const { run } = setup();
    for (const env of [{ CI: "true" }, { GITHUB_ACTIONS: "true" }] as Record<string, string>[]) {
      const r = run(["0.3.1"], env);
      expect(r.code).toBe(3);
      expect(r.log).toBe("");
    }
  });
  it("refuses bad usage", () => {
    const { run } = setup();
    expect(run([]).code).toBe(2);
    expect(run(["latest"]).code).toBe(2);
    expect(run(["0.3.1", "--key", "x"]).code).toBe(2);
  });
  it("accepts the amended 0.3.0, whose text names the custodial key EB9481D5488883E6 (ADR 0028)", () => {
    const { run } = setup();
    const r = run(["0.3.0", "--dry-run"]);
    expect(r.code, r.out).toBe(0);
    expect(r.out).not.toContain("WARNING");
    expect(r.out).not.toContain("refusing");
  });
  it("refuses a version whose text names the retired key, before fetching anything", () => {
    const { run } = setup();
    const r = run(["0.2.9"]);
    expect(r.code).toBe(4);
    expect(r.out).toContain("names minisign key ID C1DA24EE77117EA2");
    expect(r.log).not.toContain("aws ");
  });
  it("refuses a working directory that is not tmpfs", () => {
    const { run } = setup();
    const r = run(["0.3.1"], { STAT_FS: "ext2/ext3" });
    expect(r.code).toBe(4);
    expect(r.log).toBe("");
  });
  it("--dry-run fetches nothing from AWS and runs sign-protocol --dry-run with the repo allowed signers", () => {
    const { run, shm } = setup();
    const r = run(["0.3.1", "--dry-run"]);
    expect(r.code, r.out).toBe(0);
    expect(r.log).not.toContain("aws ");
    expect(r.log).toMatch(/bun run sign-protocol 0\.3\.1 --key \S+\/minisign\.key --dry-run/);
    expect(r.log).toMatch(/env 3 gpg\.format=ssh gpg\.ssh\.allowedSignersFile=\S+\/protocol\/allowed_signers/);
    expect(readdirSync(shm)).toEqual([]);
  });
  it("signs: fetches both secrets into 0600 tmpfs files, passes them to sign-protocol, never prints them, shreds them", () => {
    const { run, shm } = setup();
    const r = run(["0.3.1"]);
    expect(r.code, r.out).toBe(0);
    expect(r.log).toContain("aws ssm get-parameter --region us-east-1 --name /shrincs/protocol-signing/minisign-secret --with-decryption");
    expect(r.log).toContain("aws ssm get-parameter --region us-east-1 --name /shrincs/protocol-signing/tag-ssh-secret --with-decryption");
    expect(r.log).toContain("minisign-key-present");
    expect(r.log).toContain("ssh-key-present");
    expect(r.log).toContain("keymode 600");
    expect(r.log).toMatch(/bun run sign-protocol 0\.3\.1 --key \S+\/minisign\.key\n/);
    expect(r.out).not.toMatch(/FAKE-|PRIVATE KEY|RWQAAE/);
    expect(readdirSync(shm)).toEqual([]);
  });
  it("shreds the files and passes the exit code on when sign-protocol fails", () => {
    const { run, shm } = setup();
    const r = run(["0.3.1"], { BUN_RC: "4" });
    expect(r.code).toBe(4);
    expect(readdirSync(shm)).toEqual([]);
  });
  it("--accept-text-key-mismatch lets the owner override the text/key guard, with a warning", () => {
    const { run } = setup();
    const r = run(["0.2.9", "--dry-run", "--accept-text-key-mismatch"]);
    expect(r.code, r.out).toBe(0);
    expect(r.out).toContain("WARNING: protocol 0.2.9 names key ID C1DA24EE77117EA2");
  });
});
