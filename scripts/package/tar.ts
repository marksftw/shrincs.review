// Minimal deterministic ustar writer and reader (gzip via node:zlib). Used for the API host release tarball and for
// reading the npm package tarball that carries the Bun binary. Writer: sorted entries, mtime 0, uid/gid 0, fixed
// owner names, gzip header with mtime 0 (zlib already writes 0), so equal inputs give equal bytes.
import { gunzipSync, gzipSync } from "node:zlib";

export interface TarEntry {
  /** Path inside the archive, relative, '/'-separated. Directories end with '/'. */
  name: string;
  data?: Uint8Array;
  /** Permission bits; default 0o644 for files, 0o755 for directories. */
  mode?: number;
  /** Symlink target (creates a symlink entry). */
  linkname?: string;
}

function octal(n: number, width: number): string {
  return `${n.toString(8).padStart(width - 1, "0")}\0`;
}

function header(name: string, size: number, mode: number, type: string, linkname = ""): Buffer {
  const h = Buffer.alloc(512);
  let prefix = "";
  let base = name;
  if (Buffer.byteLength(name) > 100) {
    const cut = name.lastIndexOf("/", 154);
    if (cut <= 0 || Buffer.byteLength(name.slice(cut + 1)) > 100) throw new Error(`tar path too long: ${name}`);
    prefix = name.slice(0, cut);
    base = name.slice(cut + 1);
  }
  if (Buffer.byteLength(linkname) > 100) throw new Error(`tar link target too long: ${linkname}`);
  h.write(base, 0, 100, "utf8");
  h.write(octal(mode, 8), 100, "ascii");
  h.write(octal(0, 8), 108, "ascii");
  h.write(octal(0, 8), 116, "ascii");
  h.write(octal(size, 12), 124, "ascii");
  h.write(octal(0, 12), 136, "ascii");
  h.fill(0x20, 148, 156); // checksum placeholder
  h.write(type, 156, "ascii");
  h.write(linkname, 157, 100, "utf8");
  h.write("ustar\0", 257, "ascii");
  h.write("00", 263, "ascii");
  h.write("root", 265, "ascii");
  h.write("root", 297, "ascii");
  h.write(prefix, 345, 155, "utf8");
  let sum = 0;
  for (const b of h) sum += b;
  h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "ascii");
  return h;
}

function checkName(name: string): void {
  if (!name || name.startsWith("/") || name.split("/").includes("..")) throw new Error(`bad tar entry name: ${name}`);
}

export function createTar(entries: TarEntry[]): Buffer {
  const sorted = [...entries].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const out: Buffer[] = [];
  const seen = new Set<string>();
  for (const e of sorted) {
    checkName(e.name);
    if (seen.has(e.name)) throw new Error(`duplicate tar entry: ${e.name}`);
    seen.add(e.name);
    if (e.linkname !== undefined) {
      out.push(header(e.name, 0, e.mode ?? 0o777, "2", e.linkname));
    } else if (e.name.endsWith("/")) {
      out.push(header(e.name, 0, e.mode ?? 0o755, "5"));
    } else {
      const data = Buffer.from(e.data ?? new Uint8Array());
      out.push(header(e.name, data.length, e.mode ?? 0o644, "0"), data);
      const pad = (512 - (data.length % 512)) % 512;
      if (pad) out.push(Buffer.alloc(pad));
    }
  }
  out.push(Buffer.alloc(1024));
  return Buffer.concat(out);
}

export function createTarGz(entries: TarEntry[]): Buffer {
  return gzipSync(createTar(entries), { level: 6 });
}

export interface TarFile {
  name: string;
  type: string;
  mode: number;
  data: Buffer;
  linkname: string;
}

const str = (b: Buffer, start: number, len: number): string => {
  const s = b.subarray(start, start + len);
  const z = s.indexOf(0);
  return (z === -1 ? s : s.subarray(0, z)).toString("utf8");
};

/** Read a (possibly gzipped) tar. Supports ustar and GNU long names / pax `path` records. */
export function readTar(input: Uint8Array): TarFile[] {
  let buf = Buffer.from(input);
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = gunzipSync(buf);
  const files: TarFile[] = [];
  let off = 0;
  let longName: string | null = null;
  while (off + 512 <= buf.length) {
    const h = buf.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    const size = parseInt(str(h, 124, 12).trim() || "0", 8);
    const type = String.fromCharCode(h[156] || 0x30);
    const prefix = str(h, 345, 155);
    let name = prefix ? `${prefix}/${str(h, 0, 100)}` : str(h, 0, 100);
    const data = buf.subarray(off + 512, off + 512 + size);
    off += 512 + Math.ceil(size / 512) * 512;
    if (type === "L") {
      longName = str(data, 0, data.length);
      continue;
    }
    if (type === "x") {
      const m = /(?:^|\n)\d+ path=([^\n]*)\n/.exec(data.toString("utf8"));
      if (m) longName = m[1] as string;
      continue;
    }
    if (type === "g") continue;
    if (longName !== null) {
      name = longName;
      longName = null;
    }
    files.push({ name, type: type === "\0" ? "0" : type, mode: parseInt(str(h, 100, 8).trim() || "0", 8), data: Buffer.from(data), linkname: str(h, 157, 100) });
  }
  return files;
}
