// Short mirror of protocol/protocol.txt at /protocol.txt, the URL the homepage join line names (owner decision
// 2026-12-10). Same bytes as /swarm/protocol.txt (REQ-501, REQ-503), served as text/plain.
import type { APIRoute } from "astro";
import { protocol } from "../lib/data.ts";
import { PLACEHOLDER, textResponse } from "../lib/protocol-response.ts";

export const GET: APIRoute = () => textResponse(protocol.present ? protocol.text : PLACEHOLDER);
