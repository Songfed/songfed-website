# Songfed website

The source of [songfed.org](https://songfed.org), the website that explains [Songfed](https://github.com/Songfed/songfed). It is a static site built with Astro. The app has its own repository.

```sh
npm ci
npm run dev                                   # local preview with live reload
npm run check                                 # type check
npm test                                      # builds the site and tests it in Chromium
npm run build                                 # production build in dist/
npm run preview                               # serve dist/ on http://localhost:4321
```

The first test run needs a browser: `npx playwright install chromium`. To use an installed one, set `CHROMIUM_PATH`.

## What to change where

| Change | Place |
| --- | --- |
| Name, tagline, website address, repository and demo links | `src/brand.json`, then `npm run images` |
| Version, after each release of the app | `version` in `src/brand.json` |
| Logo | `src/lib/mark.svg`, then `npm run images` |
| App screenshots | `npm run screenshot -- path/to/screenshot.png feed`; the names are in `src/lib/shots` |
| Mastodon video | `public/mastodon.mp4`, its poster `mastodon.webp` and its captions `mastodon.vtt` |
| The main difference, as the home page and llms.txt state it | `difference` in `src/project.ts` and `src/pages/index.astro` |
| Feature list: only what works | `src/project.ts` |
| Features that are finished but not released | `nextFeatures` in `src/project.ts`; after a release, search the site for "next version" |
| Plans | `src/content/pages/roadmap.md`, the same text as `ROADMAP.md` of the app |
| Page text | `src/content/pages/*.md` (`%NAME%` becomes the project name) |
| Comparison table | `src/comparison.ts`: change `checked` after reading the projects again |
| Date shown to search engines | `updated` in `src/project.ts` |

The site's address is `websiteUrl` in `src/brand.json`; `SITE_URL` overrides it. A build without either is a preview: it asks search engines not to index it.

## Publishing

Every change on `main` that passes the checks goes online at [songfed.org](https://songfed.org) through GitHub Pages; see `.github/workflows/ci.yml`. You can also upload `dist/` to any other static host. The host should serve `404.html` for missing pages, and `.md` files as `text/markdown; charset=utf-8`.

Search engines get a sitemap, canonical addresses and structured data. AI assistants get `/llms.txt`, `/llms-full.txt` and a Markdown version of each page at `index.md`.

The music in the home page player is [Night Owl](https://freemusicarchive.org/music/Broke_For_Free/Directionless_EP/Broke_For_Free_-_Directionless_EP_-_01_Night_Owl/) by Broke For Free, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), converted to a smaller MP3. It is not covered by this repository's license. To use another track, run `npm run music -- path/to/original.mp3`, then change the credit and the comments in `src/components/Player.astro`. The same track plays in the video `public/mastodon.mp4`; its credit is in `src/components/MastodonVideo.astro`.

## Written with AI

Most of this website was written with AI (Claude), directed and tested by Tigran.

## License

[AGPL-3.0-or-later](LICENSE)
