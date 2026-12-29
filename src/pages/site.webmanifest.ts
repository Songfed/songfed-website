import { description, name } from "../project";
export const GET = () =>
  Response.json(
    {
      name,
      short_name: name,
      description,
      start_url: "/",
      display: "browser",
      background_color: "#111010",
      theme_color: "#111010",
      icons: [
        { src: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
        { src: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
