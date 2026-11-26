// Local dev server: serves src/ with live reload. Zero dependencies.
// Usage: npm run dev   (open the printed Network URL on your phone, same Wi-Fi)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const ROOT = path.resolve("src");
const PORT = Number(process.env.PORT) || 5173;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".woff2": "font/woff2", ".ico": "image/x-icon", ".pdf": "application/pdf", ".mp4": "video/mp4"
};
const RELOAD = `<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>`;
const clients = new Set();

function resolve(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  let file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  else if (!path.extname(file)) file += ".html"; // clean URLs, like Vercel
  return fs.existsSync(file) ? file : null;
}

http.createServer((req, res) => {
  if (req.url === "/__reload") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    res.write("\n"); clients.add(res); req.on("close", () => clients.delete(res)); return;
  }
  const file = resolve(req.url) || path.join(ROOT, "404.html");
  const status = resolve(req.url) ? 200 : 404;
  const ext = path.extname(file);
  let body = fs.readFileSync(file);
  if (ext === ".html") body = body.toString().replace("</body>", RELOAD + "</body>");
  res.writeHead(status, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(body);
}).listen(PORT, "0.0.0.0", () => {
  const lan = Object.values(os.networkInterfaces()).flat().find(i => i && i.family === "IPv4" && !i.internal);
  console.log(`\n  Local:   http://localhost:${PORT}`);
  if (lan) console.log(`  Network: http://${lan.address}:${PORT}  (open on your phone)`);
  console.log("");
});

let t;
fs.watch(ROOT, { recursive: true }, () => {
  clearTimeout(t);
  t = setTimeout(() => clients.forEach(c => c.write("data: reload\n\n")), 80);
});
