import { readdir, readFile } from "node:fs/promises";

import { z } from "astro/zod";
import { defineCollection } from "astro:content";

import { checked, comparisonHtml, comparisonMarkdown } from "./comparison";
import { fill } from "./project";

/** Loads the Markdown pages after filling in the project name and feature list. */
const pages = defineCollection({
  loader: {
    name: "pages",
    async load({ store, parseData, renderMarkdown, watcher }) {
      const root = new URL("./src/content/pages/", `file://${process.cwd()}/`);
      const loadAll = async () => {
        store.clear();

        for (const file of (await readdir(root)).filter((f) => f.endsWith(".md"))) {
          const raw = fill(await readFile(new URL(file, root), "utf8")).replaceAll(
            "%CHECKED%",
            checked,
          );
          const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);

          if (!match) {
            throw new Error(`${file} has no front matter`);
          }

          const id = file.replace(/\.md$/, "");
          const fields = Object.fromEntries(
            match[1]!.split("\n").map((line) => {
              const at = line.indexOf(":");

              return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
            }),
          );
          const body = match[2]!.trim();

          store.set({
            id,
            data: await parseData({ id, data: fields }),
            body: body.replace("%COMPARISON%", comparisonMarkdown),
            rendered: await renderMarkdown(body.replace("%COMPARISON%", comparisonHtml)),
          });
        }
      };

      await loadAll();
      watcher?.on("change", (path) => {
        if (path.includes("content/pages")) {
          void loadAll();
        }
      });
    },
  },
  schema: z.object({
    title: z.string().max(60),
    description: z.string().min(70).max(160),
    heading: z.string(),
  }),
});

export const collections = { pages };
