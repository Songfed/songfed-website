import { absolute, nav, updated } from "../project";
export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", ...nav.map((n) => `/${n.slug}/`)].map((p) => `  <url><loc>${absolute(p)}</loc><lastmod>${updated}</lastmod></url>`).join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml" } },
  );
