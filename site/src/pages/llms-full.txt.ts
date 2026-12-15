// /llms-full.txt (ADR 0029): full agent-readable context (endpoints, MCP tools, pins, hard rules), built from repo data.
import type { APIRoute } from "astro";
import { llmsFullTxt } from "../lib/agent-context.ts";
import { textResponse } from "../lib/protocol-response.ts";

export const GET: APIRoute = () => textResponse(llmsFullTxt());
