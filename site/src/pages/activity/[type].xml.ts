// One Atom feed per object type (01 §12 Activity feed).
import type { APIRoute, GetStaticPaths } from "astro";
import { OBJECT_TYPES, activity } from "../../lib/data.ts";
import { atomFeed } from "../../lib/atom.ts";

export const getStaticPaths: GetStaticPaths = () => Object.keys(OBJECT_TYPES).map((type) => ({ params: { type } }));

export const GET: APIRoute = ({ params }) => {
  const type = String(params.type);
  return atomFeed(`shrincs.review: ${OBJECT_TYPES[type] ?? type} activity`, `/activity/${type}.xml`, activity.filter((a) => a.objectType === type));
};
