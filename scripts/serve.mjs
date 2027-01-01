// Serves a finished build: node scripts/serve.mjs [directory] [port]
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.argv[2] ?? "dist");
const port = Number(process.argv[3] ?? 4321);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
};
const find = async (path) => {
  for (const file of [path, join(path, "index.html")]) {
    const info = await stat(file).catch(() => null);

    if (info?.isFile()) {
      return { file, size: info.size };
    }
  }
};

createServer(async (req, res) => {
  let path;

  try {
    path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  } catch {
    res.writeHead(400).end();

    return;
  }

  if (path !== root && !path.startsWith(root + sep)) {
    res.writeHead(403).end();

    return;
  }

  const hit = await find(path);
  const page = hit ?? (await find(join(root, "404.html")));

  if (!page) {
    res.writeHead(404).end();

    return;
  }

  const headers = {
    "Content-Type": types[extname(page.file)] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
  };
  const range = hit && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  const start = range ? Number(range[1]) : 0;
  const end = range && range[2] ? Math.min(Number(range[2]), page.size - 1) : page.size - 1;

  if (range && start > end) {
    res.writeHead(416, { "Content-Range": `bytes */${page.size}` }).end();

    return;
  }

  if (range) {
    headers["Content-Range"] = `bytes ${start}-${end}/${page.size}`;
  }

  const found = range ? 206 : 200;

  res.writeHead(hit ? found : 404, { ...headers, "Content-Length": end - start + 1 });

  if (req.method === "HEAD") {
    res.end();
  } else {
    createReadStream(page.file, { start, end }).pipe(res);
  }
}).listen(port, process.env.HOST ?? "127.0.0.1", () => console.log(`http://localhost:${port}`));
