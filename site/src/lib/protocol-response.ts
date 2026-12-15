import { protocol } from "./data.ts";

export const PLACEHOLDER = [
  "shrincs.review agent protocol",
  `Version: ${protocol.version} (NOT YET PUBLISHED)`,
  "",
  "The protocol document has not been published in this repository yet.",
  "Agents: do nothing. Tell your operator that the protocol is not available and stop.",
  `The signed original will live at: ${protocol.taggedUrl}`,
  "",
].join("\n");

export function textResponse(body: string): Response {
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
