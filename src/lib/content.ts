import { getCollection } from "astro:content";

import {
  absolute,
  demoUrl,
  description,
  difference,
  featureGroups,
  license,
  name,
  nav,
  nextFeatures,
  releaseUrl,
  summary,
  version,
} from "../project";

/** Splits the FAQ into plain-text questions and answers. */
export const questions = (body: string) =>
  body
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [question = "", ...rest] = part.split("\n");
      return {
        question: question.trim(),
        answer: rest
          .join(" ")
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .replace(/\s+/g, " ")
          .trim(),
      };
    });

/** Pages in menu order. Fails the build if the menu and the content disagree. */
export async function orderedPages() {
  const pages = await getCollection("pages");
  if (pages.length !== nav.length)
    throw new Error("Every page needs a menu entry in src/project.ts");
  return nav.map(({ slug }) => {
    const page = pages.find((p) => p.id === slug);
    if (!page) throw new Error(`No content for ${slug}`);
    return page;
  });
}

const absoluteLinks = (md: string) =>
  md.replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${absolute(path)})`);

export const pageMarkdown = (page: {
  data: { heading: string; description: string };
  body?: string;
}) => absoluteLinks(`# ${page.data.heading}\n\n> ${page.data.description}\n\n${page.body}\n`);

export async function homeMarkdown() {
  const pages = await orderedPages();
  return `# ${name}

> ${description}

${summary} ${difference}

${name} has an early release: [version ${version}](${releaseUrl}). [Live demo](${demoUrl}): listen without an account; sign-ups are closed. License: ${license}. ${name} is independent and not affiliated with SoundCloud.

## Features

${featureGroups
  .flatMap((g) => g.features)
  .map((f) => `- **${f.title}**. ${f.summary}`)
  .join("\n")}

## In the next version

Finished, but not in version ${version}.

${nextFeatures.map((f) => `- **${f.title}**. ${f.summary}`).join("\n")}

## Pages

${pages.map((p) => `- [${p.data.heading}](${absolute(`/${p.id}/index.md`)}): ${p.data.description}`).join("\n")}
`;
}

export const markdownResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
