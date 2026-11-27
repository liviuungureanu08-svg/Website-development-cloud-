#!/usr/bin/env node
// Tiny dependency-free static server with gzip, correct MIME types, byte-range support (video)
// and cache headers. Usage: node tools/serve.mjs dist 8080
import { createServer } from "node:http";
import { createReadStream, statSync, existsSync, readFileSync } from "node:fs";
import { join, extname, normalize, resolve } from "node:path";
import { createGzip } from "node:zlib";

const root = resolve(process.argv[2] || "dist");
const port = +(process.argv[3] || 8080);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".avif": "image/avif", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain", ".xml": "application/xml" };
const COMPRESS = new Set([".html", ".css", ".js", ".json", ".svg", ".txt", ".xml"]);

// Minimal emulation of Netlify's _headers / _redirects so local tests see production headers (CSP etc.)
function netlifyRules(dir) {
  const rules = { headers: [], redirects: [] };
  const hf = join(dir, "_headers");
  if (existsSync(hf)) {
    let cur = null;
    for (const line of readFileSync(hf, "utf8").split("\n")) {
      if (!line.trim() || line.trim().startsWith("#")) continue;
      if (!/^\s/.test(line)) { cur = { re: new RegExp("^" + line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"), h: {} }; rules.headers.push(cur); }
      else if (cur) { const i = line.indexOf(":"); cur.h[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
    }
  }
  const rf = join(dir, "_redirects");
  if (existsSync(rf)) for (const line of readFileSync(rf, "utf8").split("\n")) {
    const [from, to, code] = line.trim().split(/\s+/);
    if (from && !from.startsWith("#") && to) rules.redirects.push({ re: new RegExp("^" + from.replace(/:(\w+)/g, "(?<$1>[^/]+)") + "$"), to, code: +(code || 301) });
  }
  return rules;
}

export function start(dir = root, p = port) {
  const rules = netlifyRules(dir);
  const srv = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    for (const r of rules.redirects) {
      const m = r.re.exec(path);
      if (m) { res.writeHead(r.code, { Location: r.to.replace(/:(\w+)/g, (_, k) => m.groups?.[k] ?? "") }).end(); return; }
    }
    let file = normalize(join(dir, path));
    if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith("/")) { res.writeHead(301, { Location: path + "/" }).end(); return; }
      file = join(file, "index.html");
    }
    const extra = {};
    for (const r of rules.headers) if (r.re.test(path)) Object.assign(extra, r.h);
    if (!existsSync(file)) {
      const nf = join(dir, "404.html");
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", ...extra });
      res.end(existsSync(nf) ? readFileSync(nf) : "404"); return;
    }
    const ext = extname(file), size = statSync(file).size;
    const headers = { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes", ...extra };
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? +range[1] : 0, end = range[2] ? +range[2] : size - 1;
      res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
      createReadStream(file, { start, end }).pipe(res); return;
    }
    if (COMPRESS.has(ext) && /gzip/.test(req.headers["accept-encoding"] || "")) {
      res.writeHead(200, { ...headers, "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
      createReadStream(file).pipe(createGzip({ level: 9 })).pipe(res); return;
    }
    res.writeHead(200, { ...headers, "Content-Length": size });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => srv.listen(p, process.env.HOST || "127.0.0.1", () => ok(srv)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  start().then(() => console.log(`Serving ${root} on http://${process.env.HOST || "127.0.0.1"}:${port}/`));
}
