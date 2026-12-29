import { absolute, isPreview } from "../project";
// AI crawlers are welcome, so there are no separate rules for them.
export const GET = () =>
  new Response(
    isPreview
      ? "# Preview build without a public address\nUser-agent: *\nDisallow: /\n"
      : `User-agent: *\nAllow: /\n\nSitemap: ${absolute("/sitemap.xml")}\n`,
  );
