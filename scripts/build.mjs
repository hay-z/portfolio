// Build: copies src/ to dist/, minifying HTML, CSS and JS.
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { transform } from "esbuild";
import { minify } from "html-minifier-terser";

const SRC = path.resolve("src");
const OUT = path.resolve("dist");
fs.rmSync(OUT, { recursive: true, force: true });

async function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name);
    const to = path.join(OUT, path.relative(SRC, from));
    if (entry.isDirectory()) { fs.mkdirSync(to, { recursive: true }); await walk(from); continue; }
    const ext = path.extname(entry.name);
    const text = () => fs.readFileSync(from, "utf8");
    if (ext === ".css" || ext === ".js") {
      const { code } = await transform(text(), { loader: ext.slice(1), minify: true, target: "es2020" });
      fs.writeFileSync(to, code);
    } else if (ext === ".html") {
      fs.writeFileSync(to, await minify(text(), {
        collapseWhitespace: true, removeComments: true, minifyCSS: true, minifyJS: true,
        removeRedundantAttributes: true, useShortDoctype: true
      }));
    } else {
      fs.copyFileSync(from, to);
    }
  }
}

fs.mkdirSync(OUT, { recursive: true });
await walk(SRC);

// Cache-busting: browsers keep CSS/JS for a day (vercel.json), so tag each reference with a hash of the
// built file. A changed file gets a new URL and browsers fetch it straight after a deploy.
const hashOf = file => crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
function stamp(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { stamp(p); continue; }
    if (!entry.name.endsWith(".html")) continue;
    const html = fs.readFileSync(p, "utf8").replace(/(href|src)=("?)(\/(?:css|js)\/[^"?\s>]+\.(?:css|js))\2/g, (m, attr, q, url) => {
      const file = path.join(OUT, url);
      return fs.existsSync(file) ? `${attr}=${q}${url}?v=${hashOf(file)}${q}` : m;
    });
    fs.writeFileSync(p, html);
  }
}
stamp(OUT);
console.log("Built to dist/");
