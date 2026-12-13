// bun run sign-protocol (scripts/sign-protocol): stubbed git, minisign and gh; nothing real is signed or pushed.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { main } from "../sign-protocol/cli.ts";
import { EXIT, parseArgs, prBranch, type Deps, type RunResult } from "../sign-protocol/core.ts";

const HEAD = "a".repeat(40);
const TAG_OBJ = "b".repeat(40);
const OLD = "c".repeat(40);
const SECRET = "untrusted comment: minisign encrypted secret key\nRWRTY0IyTOPSECRETKEYMATERIAL\n";
const sha = (s: string | Buffer) => createHash("sha256").update(s).digest("hex");
const ok = (stdout = ""): RunResult => ({ code: 0, stdout: Buffer.from(stdout), stderr: "" });
const fail = (stderr = ""): RunResult => ({ code: 1, stdout: Buffer.alloc(0), stderr });

interface World {
  main: Map<string, string>;
  /** Files at an older commit OLD on main (for tags made earlier). */
  old?: Map<string, string>;
  config: Record<string, string>;
  localTag?: { obj: string; commit: string; verifies: boolean; type?: string };
  remoteTag?: string;
  remoteBranches: Set<string>;
  gh: "missing" | "unauthed" | "ok";
  prs: string[];
  minisignVerifies: boolean;
  calls: string[];
}

let tmp: string;
let keyPath: string;
let allowedPath: string;

function protocolFiles(version = "0.3.0", currentVersion = version): Map<string, string> {
  const text = `SHRINCS.REVIEW AGENT PROTOCOL\nVersion: ${version}\nDate: 2026-12-10\n\nbody\n`;
  const cur = currentVersion === version ? text : `SHRINCS.REVIEW AGENT PROTOCOL\nVersion: ${currentVersion}\nDate: 2026-12-11\n\nnewer\n`;
  return new Map([
    [`protocol/versions/protocol-v${version}.txt`, text],
    ["protocol/protocol.txt", cur],
    ["protocol/SHA256SUMS", `${sha(cur)}  protocol.txt\n${sha(text)}  versions/protocol-v${version}.txt\n`],
    ["README.md", `| SHA-256 | \`${sha(cur)}\` |\n`],
    ["config/project.json", JSON.stringify({ contentRepo: "shrincsnet/shrincs.review", protocolVersion: currentVersion })],
    ["protocol/shrincs-protocol.pub", "untrusted comment: minisign public key C1DA24EE77117EA2\nRWSifhF37iTawYJBp2Wcf8ipSbwUiKul+DwO5xPLLpl3JZg1Fw3dEDee\n"],
  ]);
}

function world(over: Partial<World> = {}): World {
  return {
    main: protocolFiles(),
    config: { "gpg.format": "ssh", "user.signingkey": "~/.ssh/id_ed25519.pub", "gpg.ssh.allowedSignersFile": allowedPath },
    remoteBranches: new Set(),
    gh: "ok",
    prs: [],
    minisignVerifies: true,
    calls: [],
    ...over,
  };
}

function deps(w: World, env: Record<string, string | undefined> = {}): Deps & { lines: string[] } {
  const lines: string[] = [];
  return {
    lines,
    env,
    log: (l) => lines.push(l),
    workDir: join(tmp, "work"),
    hasCommand: (n) => n !== "gh" || w.gh !== "missing",
    run(cmd, args) {
      const line = [cmd, ...args].join(" ");
      w.calls.push(line);
      const flag = (f: string) => args[args.indexOf(f) + 1] as string;
      if (cmd === "git") {
        const [sub, ...rest] = args;
        switch (sub) {
          case "config": return w.config[rest[1] as string] ? ok(`${w.config[rest[1] as string]}\n`) : fail();
          case "fetch": {
            if (rest[1]?.startsWith("refs/tags/") && w.remoteTag) w.localTag = { obj: w.remoteTag, commit: HEAD, verifies: true };
            return ok();
          }
          case "rev-parse": {
            const ref = rest[rest.length - 1] as string;
            if (ref === "--git-common-dir") return ok(join(tmp, "git"));
            if (ref.startsWith("refs/remotes/origin/main")) return ok(`${HEAD}\n`);
            if (ref === "refs/tags/protocol-v0.3.0") return w.localTag ? ok(`${w.localTag.obj}\n`) : fail();
            if (ref === "refs/tags/protocol-v0.3.0^{commit}") return w.localTag ? ok(`${w.localTag.commit}\n`) : fail();
            return fail();
          }
          case "show": {
            const [commit, path] = (rest[0] as string).split(":") as [string, string];
            const f = commit === HEAD ? w.main.get(path) : commit === OLD ? w.old?.get(path) : undefined;
            return f === undefined ? fail(`fatal: path ${path} does not exist`) : ok(f);
          }
          case "ls-remote": {
            if (rest[0] === "--heads") return ok(w.remoteBranches.has((rest[2] as string).replace("refs/heads/", "")) ? `${HEAD}\t${rest[2]}\n` : "");
            return ok(w.remoteTag ? `${w.remoteTag}\trefs/tags/protocol-v0.3.0\n` : "");
          }
          case "cat-file": return ok(w.localTag?.type ?? "tag");
          case "merge-base": return ok();
          case "tag": w.localTag = { obj: TAG_OBJ, commit: rest[rest.length - 1] as string, verifies: true }; return ok();
          case "verify-tag": return w.localTag?.verifies ? ok() : fail("error: no signature found");
          case "push": w.remoteTag = w.localTag?.obj; return ok();
          case "worktree": {
            const wt = rest[0] === "add" ? (rest[2] as string) : (rest[2] as string);
            if (rest[0] === "add") mkdirSync(join(wt, "protocol/versions"), { recursive: true });
            else rmSync(wt, { recursive: true, force: true });
            return ok();
          }
          case "-C": {
            if (rest[1] === "push") w.remoteBranches.add((rest[3] as string).replace("HEAD:refs/heads/", ""));
            return ok();
          }
        }
        return fail(`unexpected git ${sub}`);
      }
      if (cmd === "minisign") {
        if (args[0] === "-S") {
          writeFileSync(flag("-x"), `untrusted comment: sig\nSIG\ntrusted comment: ${flag("-t")}\nGLOBAL\n`);
          return ok();
        }
        if (args[0] === "-V") return w.minisignVerifies && existsSync(flag("-x")) ? ok() : fail("Signature verification failed");
      }
      if (cmd === "gh") {
        if (args[0] === "auth") return w.gh === "ok" ? ok() : fail("not logged in");
        if (args[1] === "list") return ok(w.prs.join("\n"));
        if (args[1] === "create") {
          w.prs.push("https://github.com/shrincsnet/shrincs.review/pull/99");
          return ok("https://github.com/shrincsnet/shrincs.review/pull/99\n");
        }
      }
      return fail(`unexpected ${line}`);
    },
  };
}

const MUTATING = [/^git fetch/, /^git tag/, /^git push/, /^git worktree/, /^git -C/, /^minisign -S/, /^gh pr create/];
const mutating = (calls: string[]) => calls.filter((c) => MUTATING.some((r) => r.test(c)));

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "sign-protocol-test-"));
  keyPath = join(tmp, "shrincs-protocol.key");
  writeFileSync(keyPath, SECRET);
  allowedPath = join(tmp, "allowed_signers");
  writeFileSync(allowedPath, "owner@example.invalid ssh-ed25519 AAAA\n");
});
afterEach(() => rmSync(tmp, { recursive: true, force: true }));

const run = (w: World, argv: string[], env: Record<string, string | undefined> = {}) => {
  const d = deps(w, env);
  const errs: string[] = [];
  const orig = console.error;
  console.error = (m: string) => errs.push(m);
  try {
    const code = main(argv, d);
    return { code, out: d.lines.join("\n"), err: errs.join("\n") };
  } finally {
    console.error = orig;
  }
};

describe("sign-protocol", () => {
  it("parses args and names the branch per the m/ row of the naming table", () => {
    expect(parseArgs(["--", "0.3.0", "--key", "/k", "--dry-run"])).toEqual({ version: "0.3.0", key: "/k", dryRun: true });
    expect(() => parseArgs(["v0.3"])).toThrow(/MAJOR.MINOR.PATCH/);
    expect(prBranch("0.3.0")).toBe("m/protocol-sign-v0-3-0");
  });

  it("refuses on CI or GitHub Actions and says why", () => {
    for (const env of [{ CI: "true" }, { GITHUB_ACTIONS: "true" }]) {
      const w = world();
      const r = run(w, ["0.3.0", "--key", keyPath], env);
      expect(r.code).toBe(EXIT.refused);
      expect(r.err).toMatch(/refusing to run: (CI|GITHUB_ACTIONS) is set.*never belong on a CI runner/);
      expect(w.calls).toEqual([]);
    }
  });

  it("refuses when the version file does not match SHA256SUMS, before any tag or signature", () => {
    const w = world();
    w.main.set("protocol/versions/protocol-v0.3.0.txt", "SHRINCS.REVIEW AGENT PROTOCOL\nVersion: 0.3.0\ntampered\n");
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.precondition);
    expect(r.err).toMatch(/refusing to sign: protocol\/versions\/protocol-v0\.3\.0\.txt .* SHA256SUMS records/);
    expect(mutating(w.calls)).toEqual(["git fetch origin main"]);
  });

  it("refuses when protocol.txt claims the version but differs from the versions/ copy", () => {
    const w = world();
    w.main.set("protocol/protocol.txt", "SHRINCS.REVIEW AGENT PROTOCOL\nVersion: 0.3.0\nother\n");
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.precondition);
    expect(r.err).toMatch(/protocol\/protocol\.txt at .* SHA256SUMS records/);
  });

  it("reads the files from the fetched commit, not the working tree", () => {
    const w = world();
    run(w, ["0.3.0", "--key", keyPath]);
    expect(w.calls).toContain(`git show ${HEAD}:protocol/versions/protocol-v0.3.0.txt`);
    expect(w.calls).toContain(`git show ${HEAD}:protocol/protocol.txt`);
  });

  it("errors clearly when the allowed signers file is not configured", () => {
    const w = world();
    delete w.config["gpg.ssh.allowedSignersFile"];
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.precondition);
    expect(r.err).toMatch(/gpg\.ssh\.allowedSignersFile is not set.*git config --global gpg\.ssh\.allowedSignersFile/);
    expect(mutating(w.calls)).toEqual([]);
  });

  it("needs SSH tag signing and a key path", () => {
    const w = world({ config: { "gpg.format": "openpgp", "user.signingkey": "x", "gpg.ssh.allowedSignersFile": allowedPath } });
    expect(run(w, ["0.3.0", "--key", keyPath]).err).toMatch(/gpg\.format must be `ssh`/);
    expect(run(world(), ["0.3.0"]).code).toBe(EXIT.usage);
    expect(run(world(), ["0.3.0", "--key", join(tmp, "nope")]).code).toBe(EXIT.precondition);
  });

  it("dry-run prints every step and runs nothing mutating", () => {
    const w = world();
    const r = run(w, ["0.3.0", "--key", keyPath, "--dry-run"]);
    expect(r.code).toBe(EXIT.ok);
    expect(mutating(w.calls)).toEqual([]);
    for (const s of ["git fetch origin main", "git tag -s -m", "git verify-tag protocol-v0.3.0", "minisign -S -s", "minisign -V -p", "git push origin refs/tags/protocol-v0.3.0", "git worktree add --detach", "commit -s -F", "push origin HEAD:refs/heads/m/protocol-sign-v0-3-0", "gh pr create --base main --head m/protocol-sign-v0-3-0"]) {
      expect(r.out).toContain(s);
    }
    expect(existsSync(join(tmp, "work"))).toBe(false);
  });

  it("happy path: check, tag, verify tag, sign, verify signature, push tag, branch, PR, in that order", () => {
    const w = world();
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.err).toBe("");
    expect(r.code).toBe(EXIT.ok);
    const order = ["git fetch origin main", "git tag -s", "git verify-tag", "minisign -S", "minisign -V", "git push origin refs/tags/protocol-v0.3.0", "git worktree add", " add -- ", "commit -s -F", "push origin HEAD:refs/heads/m/protocol-sign-v0-3-0", "git worktree remove", "gh pr create"];
    const idx = order.map((s) => w.calls.findIndex((c) => c.includes(s)));
    expect(idx.every((i) => i >= 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    expect(w.calls.find((c) => c.startsWith("git tag"))).toMatch(new RegExp(`protocol-v0\\.3\\.0 ${HEAD}$`));
    expect(w.calls.find((c) => c.startsWith("git -C") && c.includes(" add "))).toMatch(/protocol\/versions\/protocol-v0\.3\.0\.txt\.minisig protocol\/protocol\.txt\.minisig$/);
    const msg = readFileSync(join(tmp, "work", "0.3.0", "commit-msg.txt"), "utf8");
    expect(msg).toMatch(/\n\nAgent: none\/none\nTask: none\n$/);
    expect(readFileSync(join(tmp, "work", "0.3.0", "pr-body.md"), "utf8")).toContain("protocol_version: 0.3.0");
    expect(w.prs).toHaveLength(1);
  });

  it("signs only the versions/ copy when protocol.txt is another version", () => {
    const w = world({ main: protocolFiles("0.3.0", "0.4.0") });
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.ok);
    expect(w.calls.find((c) => c.startsWith("git -C") && c.includes(" add "))).toMatch(/-- protocol\/versions\/protocol-v0\.3\.0\.txt\.minisig$/);
  });

  it("is idempotent: a re-run skips the tag, the push, minisign, the branch and the PR", () => {
    const w = world();
    expect(run(w, ["0.3.0", "--key", keyPath]).code).toBe(EXIT.ok);
    w.calls = [];
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.ok);
    expect(mutating(w.calls)).toEqual(["git fetch origin main"]);
    expect(r.out).toMatch(/skip: protocol-v0\.3\.0 already exists .* and verifies/);
    expect(r.out).toContain("skip: protocol-v0.3.0 is already on origin");
    expect(r.out).toMatch(/skip: minisign signature .* verifies/);
    expect(r.out).toContain("skip: branch m/protocol-sign-v0-3-0 already exists");
    expect(r.out).toContain("skip: PR already exists");
  });

  it("stops when the signature is merged on main", () => {
    const w = world();
    const sig = "untrusted comment: sig\nSIG\n";
    w.main.set("protocol/versions/protocol-v0.3.0.txt.minisig", sig);
    w.main.set("protocol/protocol.txt.minisig", sig);
    w.localTag = { obj: TAG_OBJ, commit: HEAD, verifies: true };
    w.remoteTag = TAG_OBJ;
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.ok);
    expect(mutating(w.calls)).toEqual(["git fetch origin main"]);
    expect(r.out).toContain("no PR needed");
  });

  it("refuses when an existing tag is on an older commit whose version file differs from main's", () => {
    const old = protocolFiles();
    const text = "SHRINCS.REVIEW AGENT PROTOCOL\nVersion: 0.3.0\nDate: 2026-12-09\n\nolder body\n";
    old.set("protocol/versions/protocol-v0.3.0.txt", text);
    old.set("protocol/protocol.txt", text);
    old.set("protocol/SHA256SUMS", `${sha(text)}  protocol.txt\n${sha(text)}  versions/protocol-v0.3.0.txt\n`);
    old.set("README.md", `| SHA-256 | \`${sha(text)}\` |\n`);
    const w = world({ old, localTag: { obj: TAG_OBJ, commit: OLD, verifies: true } });
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.precondition);
    expect(r.err).toMatch(/refusing to sign bytes the tag does not cover/);
    expect(w.calls.some((c) => c.startsWith("minisign -S"))).toBe(false);
    expect(w.calls.some((c) => c.startsWith("git push"))).toBe(false);
  });

  it("refuses an existing tag that does not verify, and a remote tag that differs", () => {
    const w = world({ localTag: { obj: TAG_OBJ, commit: HEAD, verifies: false } });
    expect(run(w, ["0.3.0", "--key", keyPath]).code).toBe(EXIT.failed);
    const w2 = world({ localTag: { obj: TAG_OBJ, commit: HEAD, verifies: true }, remoteTag: "c".repeat(40) });
    expect(run(w2, ["0.3.0", "--key", keyPath]).err).toMatch(/different protocol-v0\.3\.0/);
    expect(mutating(w2.calls).filter((c) => !c.startsWith("git fetch"))).toEqual([]);
  });

  it("does not push the tag when the new signature does not verify", () => {
    const w = world({ minisignVerifies: false });
    const r = run(w, ["0.3.0", "--key", keyPath]);
    expect(r.code).toBe(EXIT.failed);
    expect(w.calls.some((c) => c.startsWith("git push"))).toBe(false);
  });

  it("without gh (or unauthenticated) prints the exact PR commands", () => {
    for (const gh of ["missing", "unauthed"] as const) {
      const w = world({ gh });
      const r = run(w, ["0.3.0", "--key", keyPath]);
      expect(r.code).toBe(EXIT.ok);
      expect(w.calls.some((c) => c.startsWith("gh pr create"))).toBe(false);
      expect(r.out).toMatch(/gh is not on PATH or not authenticated/);
      expect(r.out).toMatch(/gh pr create --base main --head m\/protocol-sign-v0-3-0 --title 'protocol: minisign signature for v0\.3\.0' --body-file \S+pr-body\.md/);
      expect(r.out).toContain("https://github.com/shrincsnet/shrincs.review/compare/main...m/protocol-sign-v0-3-0?expand=1");
    }
  });

  it("never prints key contents, and hides the key path when it comes from the environment", () => {
    const w = world();
    const a = run(w, ["0.3.0", "--key", keyPath, "--dry-run"]);
    expect(a.out).toContain(keyPath);
    const w2 = world();
    const b = run(w2, ["0.3.0"], { MINISIGN_SECRET_KEY_PATH: keyPath });
    expect(b.code).toBe(EXIT.ok);
    expect(w2.calls.find((c) => c.startsWith("minisign -S"))).toContain(`-s ${keyPath}`);
    for (const t of [a.out, a.err, b.out, b.err]) expect(t).not.toContain("TOPSECRET");
    expect(b.out).not.toContain(keyPath);
    expect(b.out).toContain("$MINISIGN_SECRET_KEY_PATH");
  });
});
