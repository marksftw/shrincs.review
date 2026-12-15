import { randomBytes } from "node:crypto";

/** Untrusted envelope (REQ-572, 01 §6.2). One boundary token per response. */
export interface Envelope {
  _untrusted: true;
  boundary: string;
  object_id: string;
  author_id: number | null;
  content: string;
}

export function newBoundary(): string {
  return randomBytes(16).toString("hex");
}

/** Wrap user-written text. If the text already contains the boundary marker, a new boundary is drawn. */
export function envelope(text: string, objectId: string, authorId: number | null, boundary = newBoundary()): Envelope {
  let b = boundary;
  while (text.includes(b)) b = newBoundary();
  return {
    _untrusted: true,
    boundary: b,
    object_id: objectId,
    author_id: authorId,
    content: `<<<UNTRUSTED_${b}>>>\n${text}\n<<<END_UNTRUSTED_${b}>>>`,
  };
}

export function isEnvelope(v: unknown): v is Envelope {
  return typeof v === "object" && v !== null && (v as Envelope)._untrusted === true && typeof (v as Envelope).boundary === "string";
}
