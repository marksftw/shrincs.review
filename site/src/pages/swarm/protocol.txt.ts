// Verbatim mirror of protocol/protocol.txt (REQ-501, REQ-503). Served as text/plain.
import type { APIRoute } from "astro";
import { protocol } from "../../lib/data.ts";
import { PLACEHOLDER, textResponse } from "../../lib/protocol-response.ts";

export const GET: APIRoute = () => textResponse(protocol.present ? protocol.text : PLACEHOLDER);
