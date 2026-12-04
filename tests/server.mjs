// Tiny static server for tests that applies dist/_headers exactly like
// Cloudflare Pages does, so the security headers and CSP are really tested.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";

const root = "dist";
const port = Number(process.env.PORT || 4321);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".mp3": "audio/mpeg" };

// Parse Cloudflare-style _headers: a path pattern line, then indented "Name: value" lines.
const rules = [];
for (const line of readFileSync(join(root, "_headers"), "utf8").split("\n")) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  if (!/^\s/.test(line)) rules.push({ re: new RegExp("^" + line.trim().replace(/\*/g, ".*") + "$"), h: [] });
  else { const i = line.indexOf(":"); rules.at(-1).h.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]); }
}

createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = normalize(join(root, url));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  for (const r of rules) if (r.re.test(url)) for (const [k, v] of r.h) {
    // This test server is plain http on localhost, so drop the "upgrade to https" rule
    // (Safari would otherwise try https://127.0.0.1 and fail). The live site is always https.
    res.setHeader(k, k === "Content-Security-Policy" ? v.replace(/;\s*upgrade-insecure-requests/, "") : v);
  }
  if (!existsSync(file)) { res.writeHead(404).end("Not found"); return; }
  res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
  res.end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`test server on http://127.0.0.1:${port}`));
