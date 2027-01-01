// Draws the social card and icons with the current name. Run with: npm run images
import { readFileSync, writeFileSync } from "node:fs";

import { chromium } from "@playwright/test";
import sharp from "sharp";

const { name, tagline } = JSON.parse(readFileSync("src/brand.json", "utf8"));
const { peaks } = JSON.parse(readFileSync("src/lib/music.json", "utf8"));
// The logo lives in src/lib/mark.svg: a bird in an orange circle.
const logo = readFileSync("src/lib/mark.svg", "utf8");

writeFileSync("public/favicon.svg", logo);
const font = readFileSync(
  "node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2",
).toString("base64");
const bars = Array.from({ length: 200 }, (_, i) => {
  const h = Math.max(
    4,
    Math.max(...peaks.slice(Math.floor(i * 2.4), Math.floor((i + 1) * 2.4))) * 1.9,
  );
  const x = i * 6;
  const fill = i < 70 ? "#ff4a1c" : "#f4f2f0";

  return `<rect x="${x}" y="${190 - h}" width="4" height="${h}" fill="${fill}"/><rect x="${x}" y="192" width="4" height="${h * 0.4}" fill="${fill}" opacity=".4"/>`;
}).join("");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

await page.setContent(`<style>@font-face{font-family:O;src:url(data:font/woff2;base64,${font});font-weight:100 900}
body{margin:0;background:#1d1b1a;color:#fff;font-family:O;height:630px;position:relative;overflow:hidden}
div{position:absolute;left:72px;top:80px}h1{font-size:128px;line-height:1;margin:0;font-weight:700;letter-spacing:-.04em;display:flex;gap:36px;align-items:center}
#n{transform:translateY(.07em)}p{font-size:42px;margin:28px 0 0;color:#a8a29e}svg.w{position:absolute;left:0;bottom:0}</style>
<div><h1>${logo.replace("<svg ", '<svg width="124" height="124" ')}<span id="n"></span></h1><p id="t"></p></div>
<svg class="w" width="1200" height="270" viewBox="0 0 1200 270">${bars}</svg>`);
await page.evaluate(
  async ([n, t]) => {
    document.querySelector("#n").textContent = n;
    document.querySelector("#t").textContent = t;
    await document.fonts.ready;
  },
  [name, tagline],
);
await sharp(await page.screenshot())
  .png({ palette: true })
  .toFile("public/og.png");
await browser.close();

// Home screen icons fill the whole square with the orange of the circle, because phones round them.
const png = (size, svg) =>
  sharp(Buffer.from(svg), { density: (72 * size) / 62 })
    .resize(size, size)
    .png();
const square = logo.replace(
  /<circle[^>]*\/>/,
  '<rect x="1" y="1" width="62" height="62" fill="#ff4a1c"/>',
);

await png(180, square).flatten().toFile("public/apple-touch-icon.png");
await png(512, square).flatten().toFile("public/icon-512.png");
const small = await png(32, logo).toBuffer();
const head = Buffer.from([0, 0, 1, 0, 1, 0, 32, 32, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0]);

head.writeUInt32LE(small.length, 14);
writeFileSync("public/favicon.ico", Buffer.concat([head, small]));
