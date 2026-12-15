import type { APIRoute } from "astro";
import { activity } from "../lib/data.ts";
import { atomFeed } from "../lib/atom.ts";

export const GET: APIRoute = () => atomFeed("shrincs.review: all activity", "/activity.xml", activity);
