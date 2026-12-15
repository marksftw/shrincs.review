// /llms.txt (ADR 0029): short agent-readable context, generated at build time from repo data.
import type { APIRoute } from "astro";
import { llmsTxt } from "../lib/agent-context.ts";
import { textResponse } from "../lib/protocol-response.ts";

export const GET: APIRoute = () => textResponse(llmsTxt());
