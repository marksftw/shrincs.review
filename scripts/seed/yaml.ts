// Minimal deterministic YAML emitter for seed records (front matter only).
// Strings are always double-quoted (JSON escaping is valid YAML 1.2), so the output never depends on
// YAML's implicit typing rules. Keys are emitted in insertion order.

type Val = string | number | boolean | null | undefined | Val[] | { [k: string]: Val };

function scalar(v: string | number | boolean | null | undefined): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "string") return JSON.stringify(v);
  return String(v);
}

function isScalar(v: Val): v is string | number | boolean | null | undefined {
  return v === null || typeof v !== "object";
}

function emit(v: Val, indent: number, out: string[], prefix: string): void {
  const pad = " ".repeat(indent);
  if (isScalar(v)) {
    out.push(`${prefix}${scalar(v)}`);
    return;
  }
  if (Array.isArray(v)) {
    if (v.length === 0) {
      out.push(`${prefix}[]`);
      return;
    }
    if (v.every(isScalar)) {
      out.push(`${prefix}[${v.map((x) => scalar(x as string)).join(", ")}]`);
      return;
    }
    if (prefix.trim() !== "" && prefix.trim() !== "-") out.push(prefix.trimEnd());
    for (const item of v) {
      if (isScalar(item)) out.push(`${pad}- ${scalar(item)}`);
      else emitMap(item as { [k: string]: Val }, indent + 2, out, `${pad}- `);
    }
    return;
  }
  const entries = Object.entries(v).filter(([, x]) => x !== undefined);
  if (entries.length === 0) {
    out.push(`${prefix}{}`);
    return;
  }
  out.push(prefix.trimEnd());
  emitMap(v, indent, out, pad);
}

function emitMap(m: { [k: string]: Val }, indent: number, out: string[], firstPrefix: string): void {
  const pad = " ".repeat(indent);
  let first = true;
  for (const [k, x] of Object.entries(m)) {
    if (x === undefined) continue;
    const key = /^[A-Za-z_][A-Za-z0-9_-]*$/.test(k) ? k : JSON.stringify(k);
    const lead = first ? firstPrefix : pad;
    first = false;
    if (isScalar(x) || (Array.isArray(x) && x.every(isScalar)) || (typeof x === "object" && !Array.isArray(x) && Object.keys(x).length === 0)) {
      emit(x, indent + 2, out, `${lead}${key}: `);
    } else if (Array.isArray(x)) {
      out.push(`${lead}${key}:`);
      for (const item of x) {
        if (isScalar(item)) out.push(`${pad}  - ${scalar(item)}`);
        else emitMap(item as { [k: string]: Val }, indent + 4, out, `${pad}  - `);
      }
    } else {
      out.push(`${lead}${key}:`);
      emitMap(x as { [k: string]: Val }, indent + 2, out, `${pad}  `);
    }
  }
}

/** Render a mapping as a YAML document body (no `---` fences). */
export function toYaml(m: { [k: string]: Val }): string {
  const out: string[] = [];
  emitMap(m, 0, out, "");
  return out.join("\n") + "\n";
}

/** Render a Markdown record with front matter. */
export function record(front: { [k: string]: Val }, body: string): string {
  return `---\n${toYaml(front)}---\n\n${body.trim()}\n`;
}

export type { Val };
