// Versioned mirrors (REQ-504): every protocol-v* tag found in the content repo, plus the working-tree version.
import type { APIRoute, GetStaticPaths } from "astro";
import { protocol } from "../../lib/data.ts";
import { PLACEHOLDER, textResponse } from "../../lib/protocol-response.ts";

export const getStaticPaths: GetStaticPaths = () => {
  const versions = protocol.versions.length ? protocol.versions : [{ version: protocol.version, text: PLACEHOLDER, sha256: "" }];
  return versions.map((v) => ({ params: { version: v.version }, props: { text: v.text } }));
};

export const GET: APIRoute = ({ props }) => textResponse((props as { text: string }).text);
