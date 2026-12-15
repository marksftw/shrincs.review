import type { APIRoute } from "astro";
import { manifestBody } from "../../lib/export.ts";

export const GET: APIRoute = () => new Response(manifestBody, { headers: { "content-type": "application/json" } });
