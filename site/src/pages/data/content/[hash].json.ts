import type { APIRoute, GetStaticPaths } from "astro";
import { exportFiles } from "../../../lib/export.ts";

export const getStaticPaths: GetStaticPaths = () => exportFiles.map((f) => ({ params: { hash: f.sha256 }, props: { body: f.body } }));
export const GET: APIRoute = ({ props }) => new Response((props as { body: string }).body, { headers: { "content-type": "application/json" } });
