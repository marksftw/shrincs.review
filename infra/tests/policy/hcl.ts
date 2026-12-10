// Tiny static helpers over HCL text. No parser: regex plus brace matching, good enough for policy checks.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export const INFRA = new URL("../..", import.meta.url).pathname;

const SKIP = new Set(["lambdas", "node_modules", ".terraform", ".tofu-cache"]);

export function walk(dir: string = INFRA): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

export const rel = (p: string): string => relative(INFRA, p);

export function tfFiles(): string[] {
  return walk().filter((p) => p.endsWith(".tf"));
}

export function read(p: string): string {
  return readFileSync(p, "utf8");
}

/** Drop `#` and `//` line comments (not inside strings, approximately). */
export function stripComments(text: string): string {
  return text
    .split("\n")
    .map((l) => l.replace(/(^|\s)(#|\/\/).*$/, ""))
    .join("\n");
}

export interface Block {
  type: string;
  name: string;
  body: string;
}

/** All `resource "<type>" "<name>" { ... }` blocks of the given type. */
export function resources(text: string, type: string): Block[] {
  const out: Block[] = [];
  const re = new RegExp(`resource\\s+"(${type})"\\s+"([^"]+)"\\s*\\{`, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    let depth = 1;
    let i = re.lastIndex;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
    }
    out.push({ type: m[1] ?? type, name: m[2] ?? "", body: text.slice(re.lastIndex, i - 1) });
  }
  return out;
}
