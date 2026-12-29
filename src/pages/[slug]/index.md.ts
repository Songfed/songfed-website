import type { APIRoute } from "astro";

import { markdownResponse, orderedPages, pageMarkdown } from "../../lib/content";

export const getStaticPaths = async () =>
  (await orderedPages()).map((page) => ({ params: { slug: page.id }, props: { page } }));
export const GET: APIRoute = ({ props }) => markdownResponse(pageMarkdown(props.page));
