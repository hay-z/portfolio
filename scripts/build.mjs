// Build: copies src/ to dist/, minifying HTML, CSS and JS.
import fs from "node:fs";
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
console.log("Built to dist/");
