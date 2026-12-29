import { homeMarkdown, orderedPages, pageMarkdown } from "../lib/content";
export const GET = async () =>
  new Response(
    [await homeMarkdown(), ...(await orderedPages()).map(pageMarkdown)].join("\n---\n\n"),
  );
