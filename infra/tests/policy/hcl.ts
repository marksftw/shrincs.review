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

/**
 * The argument of the first `jsonencode(...)` in `body`, parsed as an HCL literal: objects (`key = value`, quoted or bare
 * keys, newline- or comma-separated), tuples, strings, numbers and booleans. No expressions or interpolation: anything
 * else throws, so a test never silently checks a partial value.
 */
export function jsonencodeLiteral(body: string): unknown {
  const start = body.indexOf("jsonencode(");
  if (start < 0) throw new Error("no jsonencode(");
  const src = stripComments(body.slice(start + "jsonencode(".length));
  let i = 0;
  const ws = (nl: boolean) => {
    while (i < src.length && (src[i] === " " || src[i] === "\t" || src[i] === "\r" || (nl && src[i] === "\n"))) i++;
  };
  const fail = (what: string): never => {
    throw new Error(`jsonencodeLiteral: ${what} at ${JSON.stringify(src.slice(i, i + 30))}`);
  };
  const str = (): string => {
    let out = "";
    for (i++; i < src.length && src[i] !== '"'; i++) {
      if (src[i] === "$" && src[i + 1] === "{") fail("interpolation");
      if (src[i] === "\\") {
        i++;
        out += src[i] === "n" ? "\n" : src[i];
      } else out += src[i];
    }
    if (src[i++] !== '"') fail("unterminated string");
    return out;
  };
  const value = (): unknown => {
    ws(true);
    const c = src[i];
    if (c === '"') return str();
    if (c === "{") {
      i++;
      const o: Record<string, unknown> = {};
      for (;;) {
        ws(true);
        if (src[i] === "}") {
          i++;
          return o;
        }
        let key: string;
        if (src[i] === '"') key = str();
        else {
          const m = /^[A-Za-z_][A-Za-z0-9_-]*/.exec(src.slice(i));
          if (!m) return fail("object key");
          key = m[0];
          i += key.length;
        }
        ws(false);
        if (src[i] !== "=" && src[i] !== ":") fail("expected =");
        i++;
        o[key] = value();
        ws(false);
        if (src[i] === ",") i++;
        else if (src[i] !== "\n" && src[i] !== "}") fail("expected newline, comma or }");
      }
    }
    if (c === "[") {
      i++;
      const a: unknown[] = [];
      for (;;) {
        ws(true);
        if (src[i] === "]") {
          i++;
          return a;
        }
        a.push(value());
        ws(true);
        if (src[i] === ",") i++;
        else if (src[i] !== "]") fail("expected , or ]");
      }
    }
    const m = /^(?:-?\d+(?:\.\d+)?|true|false|null)\b/.exec(src.slice(i));
    if (!m) return fail("value");
    i += m[0].length;
    return JSON.parse(m[0]) as unknown;
  };
  const v = value();
  ws(true);
  if (src[i] !== ")") fail("expected )");
  return v;
}
