/**
 * First-load JS for a pre-rendered route: every script the HTML loads up front
 * (script src and modulepreload links), gzipped. Run after `pnpm build`.
 *
 *   pnpm size        → measures "/"
 *   pnpm size /work  → measures another route
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const route = process.argv[2] ?? "/";
const appDir = path.join(".next", "server", "app");
const htmlFile = path.join(appDir, route === "/" ? "index.html" : `${route.replace(/^\//, "")}.html`);
if (!existsSync(htmlFile)) {
  console.error(`No pre-rendered HTML at ${htmlFile}. Run \`pnpm build\` first.`);
  process.exit(1);
}

const html = readFileSync(htmlFile, "utf8");
const srcs = new Set<string>();
for (const m of html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)) srcs.add(m[1]);
for (const m of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js)"/g)) srcs.add(m[1]);

let raw = 0;
let gz = 0;
const rows: [string, number][] = [];
for (const src of srcs) {
  const file = path.join(".next", decodeURIComponent(src.replace(/^\/_next\//, "").split("?")[0]));
  if (!existsSync(file)) continue;
  const buf = readFileSync(file);
  const size = gzipSync(buf, { level: 9 }).length;
  raw += buf.length;
  gz += size;
  rows.push([path.basename(file), size]);
}

rows.sort((a, b) => b[1] - a[1]);
for (const [name, size] of rows) console.log(`${(size / 1024).toFixed(1).padStart(7)} KB  ${name}`);
console.log(`\nFirst-load JS for ${route}: ${(gz / 1024).toFixed(1)} KB gzipped (${(raw / 1024).toFixed(1)} KB raw, ${rows.length} files)`);
