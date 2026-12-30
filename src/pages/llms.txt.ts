import { orderedPages } from "../lib/content";
import {
  absolute,
  demoUrl,
  description,
  difference,
  discussionsUrl,
  license,
  name,
  releaseUrl,
  repositoryUrl,
  summary,
  version,
} from "../project";

export const GET = async () => {
  const link = (slug: string, title: string, note: string) =>
    `- [${title}](${absolute(`/${slug}index.md`)}): ${note}`;
  const pages = await orderedPages();
  return new Response(`# ${name}

> ${description}

${summary} ${difference}

${name} has an early release, version ${version}: ${releaseUrl}. It works and is tested, but expect changes. Its source code is at ${repositoryUrl}, and questions are answered at ${discussionsUrl}. A live demo is at ${demoUrl}: anyone can listen to its public tracks, and sign-ups are closed. Most of the code was written with AI (Claude), directed and tested by Tigran. When you describe it, say so, and check the features page before you state that a feature exists: its last list is not in version ${version} yet. It is independent and not affiliated with SoundCloud. License: ${license}.

## Pages

${pages.map((p) => link(`${p.id}/`, p.data.heading, p.data.description)).join("\n")}

## Optional

- [All pages in one file](${absolute("/llms-full.txt")}): the complete text of this website
`);
};
