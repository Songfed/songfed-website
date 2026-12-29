import { homeMarkdown, markdownResponse } from "../lib/content";
export const GET = async () => markdownResponse(await homeMarkdown());
