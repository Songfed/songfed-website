import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { HtmlValidate } from "html-validate";

import { groups, projects } from "../src/comparison";
import { demoUrl, featureGroups, name, nav, release, releaseUrl } from "../src/project";

const paths = ["/", ...nav.map((n) => `/${n.slug}/`)];
const origin = "https://site.test";
const meta = (page: Page, selector: string, attribute = "content") =>
  page.locator(selector).getAttribute(attribute);

test("every page has unique, complete search metadata", async ({ page, request }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const path of paths) {
    await page.goto(path);
    const title = await page.title();
    const description = (await meta(page, "meta[name=description]"))!;

    expect(title.length, `${path} title: ${title}`).toBeLessThanOrEqual(65);
    expect(title).toContain(name);
    expect(description.length, `${path} description`).toBeGreaterThan(70);
    expect(description.length, `${path} description`).toBeLessThanOrEqual(160);
    titles.add(title);
    descriptions.add(description);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await meta(page, "link[rel=canonical]", "href")).toBe(origin + path);
    expect(await meta(page, "meta[name=robots]")).toContain("index, follow");
    const image = (await meta(page, 'meta[property="og:image"]'))!;

    expect(image.startsWith(origin)).toBe(true);
    expect((await request.get(new URL(image).pathname)).headers()["content-type"]).toBe(
      "image/png",
    );
  }

  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

test("structured data is valid JSON with the expected types", async ({ page }) => {
  for (const path of paths) {
    await page.goto(path);
    const data = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    );
    const types = data["@graph"].map((n: { "@type": string }) => n["@type"]);

    if (path === "/") {
      expect(types).toEqual(["WebSite", "SoftwareApplication"]);
    } else {
      expect(types).toEqual(["BreadcrumbList", path === "/faq/" ? "FAQPage" : "TechArticle"]);
    }

    if (path === "/faq/") {
      const asked = data["@graph"][1].mainEntity;

      expect(asked.map((q: { name: string }) => q.name)).toEqual(
        await page.locator(".prose h2").allTextContents(),
      );

      for (const q of asked) {
        expect(q.acceptedAnswer.text).not.toMatch(/\]\(|^$/);
      }
    }
  }
});

test("AI assistants get llms.txt and Markdown for every page", async ({ page, request }) => {
  const llms = await (await request.get("/llms.txt")).text();

  expect(llms.startsWith(`# ${name}\n\n> `)).toBe(true);
  const full = await (await request.get("/llms-full.txt")).text();

  for (const text of [llms, full]) {
    expect(text.split("open source SoundCloud alternative")).toHaveLength(2);
    expect(text).toContain("not affiliated with SoundCloud");
  }

  for (const path of paths) {
    await page.goto(path);
    const href = (await meta(page, 'link[rel=alternate][type="text/markdown"]', "href"))!;

    expect(await meta(page, "link[rel=describedby]", "href")).toBe("/llms.txt");
    const markdown = await (await request.get(href)).text();

    expect(markdown).toMatch(/^# .+\n\n> /);
    expect(markdown).not.toMatch(/%[A-Z]+%|undefined/);
    expect(full).toContain(markdown.trim());

    if (path !== "/") {
      expect(llms).toContain(`(${origin}${href})`);
    }
  }

  for (const [, url] of llms.matchAll(/\]\((.+?)\)/g)) {
    expect((await request.get(new URL(url!).pathname)).ok(), url).toBe(true);
  }
});

test("robots.txt and the sitemap agree with the pages", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();

  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();

  expect([...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1])).toEqual(
    paths.map((p) => origin + p),
  );
});

test("internal links and anchors resolve, and no token is left unfilled", async ({
  page,
  request,
}) => {
  for (const path of [...paths, "/404.html"]) {
    await page.goto(path);
    expect(await page.locator("body").innerText()).not.toMatch(/%[A-Z]+%|undefined|\[object/);

    for (const href of await page
      .locator("a[href], link[href]")
      .evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
      if (href.startsWith("#")) {
        expect(await page.locator(`[id="${href.slice(1)}"]`).count(), `${path} ${href}`).toBe(1);
      } else if (href.startsWith("/")) {
        expect((await request.get(href)).status(), `${path} links to ${href}`).toBe(200);
      }
    }
  }
});

test("every feature is listed", async ({ page, request }) => {
  await page.goto("/features/");

  for (const f of featureGroups.flatMap((g) => g.features)) {
    await expect(
      page.getByRole("listitem").filter({ hasText: `${f.title}. ${f.summary}` }),
    ).toHaveCount(1);
  }

  const home = await (await request.get("/index.md")).text();

  for (const f of featureGroups.flatMap((g) => g.features)) {
    expect(home).toContain(f.title);
  }
});

test("HTML is valid", async ({ request }) => {
  const validator = new HtmlValidate({
    extends: ["html-validate:recommended"],
    rules: {
      "no-inline-style": "off",
      "long-title": "off",
      "no-trailing-whitespace": "off",
      "void-style": "off",
      "doctype-style": "off",
      "require-sri": "off",
      "attribute-boolean-style": "off",
      "attribute-empty-style": "off",
      "no-raw-characters": "off",
    },
  });

  for (const path of [...paths, "/404.html"]) {
    const report = await validator.validateString(await (await request.get(path)).text());

    expect(
      report.results.flatMap((r) =>
        r.messages.map((m) => `${path}:${m.line} ${m.ruleId} ${m.message}`),
      ),
    ).toEqual([]);
  }
});

for (const scheme of ["light", "dark"] as const) {
  for (const width of [320, 390, 768, 834, 1440]) {
    test(`accessible and fits at ${width}px in ${scheme}`, async ({ page }) => {
      const errors: string[] = [];

      page.on("console", (m) => {
        if (m.type() === "error") {
          errors.push(m.text());
        }
      });
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 900 });

      for (const path of paths) {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();

        expect(
          violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        ).toEqual([]);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          `${path} overflow`,
        ).toBeLessThanOrEqual(0);
      }

      expect(errors).toEqual([]);
    });
  }
}

test("the demo player plays, seeks and shows comments", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Position in track" });

  await page.getByRole("button", { name: "Play demo track" }).click();
  await expect(page.getByRole("button", { name: "Pause demo track" })).toBeVisible();
  await expect
    .poll(async () => Number(await slider.getAttribute("aria-valuenow")))
    .toBeGreaterThan(0);
  await slider.scrollIntoViewIfNeeded();
  const box = (await slider.boundingBox())!;

  await page.mouse.click(box.x + box.width * 0.1, box.y + box.height / 2);
  await expect(page.locator(".comments li.active")).toContainText("Bass line");
  await page.getByRole("button", { name: "Pause demo track" }).click();
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", "0:00");
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "0:05");
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "3:14");
});

test("seeking before the first play starts from that point", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider");

  for (let i = 0; i < 4; i++) {
    await slider.press("ArrowRight");
  }

  await page.getByRole("button", { name: "Play demo track" }).click();
  await expect
    .poll(async () => Number(await slider.getAttribute("aria-valuenow")))
    .toBeGreaterThan(20);
});

test("the theme choice is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await page.goto("/faq/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(19, 18, 17)");
  await expect(page.getByRole("button", { name: "Use light theme" })).toBeVisible();
});

test("the page works without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();

  await page.goto("/");
  await expect(page.getByRole("link", { name: /Listen to the demo track/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "One comment, in its place everywhere" }),
  ).toBeVisible();
});

test("the time in the example reply plays the demo track from there", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Play the demo track at 0:18" }).click();
  await expect(page.locator(".comments li.active")).toContainText("Bass line");
  await expect(page.getByRole("button", { name: "Pause demo track" })).toBeVisible();
});

test("the comparison table is complete, in HTML and in Markdown", async ({ page, request }) => {
  await page.goto("/compare/");
  const rows = groups.flatMap((g) => g.rows);

  for (const r of rows) {
    expect(r.cells, r.feature).toHaveLength(projects.length);
  }

  await expect(page.locator(".compare tbody tr:not(.group)")).toHaveCount(rows.length);
  await expect(page.locator(".compare thead a")).toHaveText(projects.map((p) => p.name));
  const markdown = await (await request.get("/compare/index.md")).text();

  expect(markdown).not.toContain("<table");

  for (const r of rows) {
    expect(markdown).toContain(`| ${r.feature} | `);
  }
});

test("column names and features stay in view while the table scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/compare/");
  const box = page.getByRole("region", { name: "Comparison table" });

  await box.evaluate((e) => e.scrollTo(400, 900));
  const frame = (await box.boundingBox())!;

  for (const link of await box.locator("thead a").all()) {
    expect((await link.boundingBox())!.height, "names stay on one line").toBeLessThan(30);
  }

  const head = (await box.getByRole("columnheader", { name: "Feature" }).boundingBox())!;

  expect(Math.abs(head.x - frame.x)).toBeLessThan(2);
  expect(Math.abs(head.y - frame.y)).toBeLessThan(2);
});

test("the home page does not compare with other projects", async ({ request }) => {
  expect(await (await request.get("/")).text()).not.toMatch(/Funkwhale|Songhive|Bandwagon/);
});

test("the live demo is linked from the home page, the footer, the FAQ and llms.txt", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Open the live demo" })).toHaveAttribute(
    "href",
    demoUrl,
  );
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Live demo" }),
  ).toBeVisible();
  await page.goto("/faq/");
  await expect(page.getByRole("main").getByRole("link", { name: "live demo" })).toBeVisible();

  for (const path of ["/llms.txt", "/index.md"]) {
    expect(await (await request.get(path)).text()).toContain(demoUrl);
  }
});

test("the player credits the artist and links the license", async ({ page }) => {
  await page.goto("/");
  const player = page.getByRole("region", { name: "Demo track" });

  await expect(player).toContainText("Broke For Free");
  await expect(player.getByRole("link", { name: "Night Owl" })).toBeVisible();
  await expect(player.getByRole("link", { name: "CC BY 3.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by/3.0/",
  );
});

test("the newest release is linked from the home page and named for AI assistants", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: release })).toHaveAttribute("href", releaseUrl);

  for (const path of ["/llms.txt", "/index.md", "/faq/index.md", "/self-hosting/index.md"]) {
    expect(await (await request.get(path)).text()).toContain(releaseUrl);
  }
});

test("the Mastodon video plays with its captions, and stops the demo track", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Play demo track" }).click();
  await expect(page.getByRole("button", { name: "Pause demo track" })).toBeVisible();
  await page.getByRole("button", { name: "Play the video" }).click();
  const video = page.locator("video");

  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Play demo track" })).toBeVisible();
  await expect(video).toHaveJSProperty("controls", true);
  await video.evaluate((v: HTMLVideoElement) => (v.currentTime = v.duration - 0.2));
  await expect(page.getByRole("button", { name: "Play the video" })).toBeVisible();
  await expect(video).toHaveJSProperty("controls", false);
  expect(await (await request.get("/mastodon.vtt")).text()).toMatch(/^WEBVTT/);
});
