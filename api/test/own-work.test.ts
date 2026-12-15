// Protocol 7.1: a reviewer is never assigned their own work. A graph-curation PR can add its curator to a node's
// authors after the node's object-review task was made; the next import must carry that into the task.
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadRepo, type RepoContent } from "@shrincs/checker";
import { all } from "../src/db.ts";
import { eligibleFor } from "../src/leases.ts";
import { importRepo, taskRow } from "../src/tasks.ts";
import { REAL_ROOT, makeEnv } from "./helpers.ts";

const CONTENT = resolve(REAL_ROOT, "tests", "fixtures", "content");
const NODE = "CON-merkle-tree";
const AUTHOR = 9000003; // original author of CON-merkle-tree in the fixture
const CURATOR = 9000077;

function withAuthors(repo: RepoContent, authors: number[]): RepoContent {
  const nodes = repo.nodes.map((n) => (n.data.id === NODE ? { ...n, data: { ...n.data, authors } } : n));
  return { ...repo, nodes } as RepoContent;
}

const person = (id: number) => ({ id, login: `u${id}`, tier: "T1", tier_inputs: "{}", capability: "{}" }) as never;
const cap = { tracks: [], tools: [] };
const opts = { probation: false, conflicted: false };

describe("own-work exclusion follows the subject's current authors", () => {
  it("a curator added after the task was made cannot review the node, and earlier authors stay excluded", () => {
    const env = makeEnv({ root: CONTENT });
    importRepo(env.ctx, "r1", "system:import", loadRepo(CONTENT));
    const rows = all<{ id: string; subject_authors: string }>(env.ctx.db,
      "SELECT id, subject_authors FROM tasks WHERE synthetic = 1 AND kind = 'object-review' AND subject = ?", NODE);
    expect(rows).toHaveLength(1);
    const id = rows[0]!.id;
    expect(JSON.parse(rows[0]!.subject_authors)).toEqual([AUTHOR]);
    expect(eligibleFor(env.ctx, person(CURATOR), taskRow(env.ctx, id)!, cap, opts).reason).not.toBe("independence:own-work");

    // A curation PR merges and adds the curator.
    importRepo(env.ctx, "r2", "system:import", withAuthors(loadRepo(CONTENT), [AUTHOR, CURATOR]));
    expect(JSON.parse(taskRow(env.ctx, id)!.subject_authors)).toEqual([AUTHOR, CURATOR]);
    expect(eligibleFor(env.ctx, person(CURATOR), taskRow(env.ctx, id)!, cap, opts)).toEqual({ ok: false, reason: "independence:own-work" });
    expect(all(env.ctx.db, "SELECT seq FROM audit WHERE op = 'task.authors' AND object = ?", id)).toHaveLength(1);

    // Re-importing the same content changes nothing; a later edit that drops an author does not re-admit them.
    importRepo(env.ctx, "r3", "system:import", withAuthors(loadRepo(CONTENT), [AUTHOR, CURATOR]));
    importRepo(env.ctx, "r4", "system:import", withAuthors(loadRepo(CONTENT), [CURATOR]));
    expect(JSON.parse(taskRow(env.ctx, id)!.subject_authors)).toEqual([AUTHOR, CURATOR]);
    expect(eligibleFor(env.ctx, person(AUTHOR), taskRow(env.ctx, id)!, cap, opts)).toEqual({ ok: false, reason: "independence:own-work" });
    expect(all(env.ctx.db, "SELECT seq FROM audit WHERE op = 'task.authors' AND object = ?", id)).toHaveLength(1);
  });
});
