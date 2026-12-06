// Mockup vs build screenshots for design review, side by side.
//
//   pnpm shoot home            every home section
//   pnpm shoot home hero       one home section
//   pnpm shoot contact         a whole page (contact, work, case, arrangements, arrangement, order)
//   pnpm shoot all             every page
//   flags: --light  --motion (full motion instead of reduced)  --url=http://localhost:3000  --widths=375,1440
//
// Output: .screenshots/<page>[-<section>]/<width>[-light].png (gitignored).
// The mockups (docs/design/*.dc.html) use a design-tool runtime that isn't in
// the repo, so `renderMockup` re-implements the small part they use: inline
// <dc-import> (Nav, Foot), expand <sc-for>/<sc-if> and fill {{…}} bindings from
// each file's own `renderVals()`.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { chromium, type Page } from "@playwright/test";

const DESIGN_DIR = join(process.cwd(), "docs/design");

const HOME_SECTIONS: Record<string, { mock: string; ours: string }> = {
  nav: { mock: "header", ours: "header" },
  hero: { mock: "section#top", ours: "#top" },
  work: { mock: "#work", ours: "#work" },
  log: { mock: "section[aria-labelledby=log]", ours: "#log" },
  music: { mock: "#music", ours: "#music" },
  lab: { mock: "#lab", ours: "#lab" },
  about: { mock: "#about", ours: "#about" },
  footer: { mock: "footer", ours: "footer" },
};

const PAGES: Record<string, { mock: string; path: string; sections?: typeof HOME_SECTIONS }> = {
  home: { mock: "Home.dc.html", path: "/", sections: HOME_SECTIONS },
  contact: { mock: "Contact.dc.html", path: "/contact" },
  work: { mock: "Work.dc.html", path: "/work" },
  case: { mock: "CaseFullScore.dc.html", path: "/work/full-score" },
  arrangements: { mock: "Arrangements.dc.html", path: "/music/arrangements" },
  arrangement: { mock: "Arrangement.dc.html", path: "/music/arrangements/erase-me" },
  order: { mock: "Order.dc.html", path: "/orders/demo" },
};

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const flag = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const light = args.includes("--light");
const fullMotion = args.includes("--motion");
const base = flag("url") ?? "http://localhost:3000";
const widths = (flag("widths") ?? "375,768,1440").split(",").map(Number);

interface DcFile {
  template: string;
  script: string;
}

/** Splits a .dc.html file into its <x-dc> template and its logic script. */
function readDc(name: string): DcFile {
  const html = readFileSync(join(DESIGN_DIR, name.endsWith(".html") ? name : `${name}.dc.html`), "utf8");
  return {
    template: html.match(/<x-dc>([\s\S]*?)<\/x-dc>/)?.[1] ?? "",
    script: html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? "",
  };
}

async function renderMockup(page: Page) {
  const imports = Object.fromEntries(["Nav", "Foot"].map((n) => [n, readDc(n)]));
  await page.addScriptTag({ path: join(process.cwd(), "scripts/lib/dc-runtime.js") });
  await page.evaluate((imp) => (window as unknown as { __renderDc: (i: unknown) => void }).__renderDc(imp), imports);
}

async function capture(page: Page, url: string, selector: string, width: number, mockFile?: string) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(url, { waitUntil: "load" });
  // Our pages: give lazy islands a moment. Not "networkidle": Turnstile on
  // /contact keeps a connection open.
  if (!mockFile) await page.waitForTimeout(1200);
  if (mockFile) await renderMockup(page);
  await page.evaluate(() => document.fonts.ready);
  const el = page.locator(selector).first();
  if (!(await el.count())) return undefined;
  await el.scrollIntoViewIfNeeded();
  // Lazy images (next/image) must finish before the capture.
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.complete
          ? null
          : new Promise((r) => {
              img.addEventListener("load", r, { once: true });
              img.addEventListener("error", r, { once: true });
            });
      }),
    ),
  );
  // Show every reveal (scrolling alone would not reach them in a full-page capture).
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-revealed")));
  return selector === "body" ? page.screenshot({ fullPage: true }) : el.screenshot();
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    reducedMotion: fullMotion ? "no-preference" : "reduce",
    colorScheme: light ? "light" : "dark",
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const [pageName = "all", sectionName] = positional;
  const pageNames = pageName === "all" ? Object.keys(PAGES) : [pageName];

  for (const name of pageNames) {
    const spec = PAGES[name];
    if (!spec) throw new Error(`Unknown page ${name}. Pages: ${Object.keys(PAGES).join(", ")}`);
    const targets = spec.sections
      ? Object.entries(spec.sections).filter(([s]) => !sectionName || s === sectionName)
      : [["page", { mock: "body", ours: "body" }] as const];
    const mockPath = join(DESIGN_DIR, spec.mock);

    for (const [section, sel] of targets) {
      const dir = join(process.cwd(), ".screenshots", spec.sections ? `${name}-${section}` : name);
      mkdirSync(dir, { recursive: true });
      for (const width of widths) {
        const mock = existsSync(mockPath) ? await capture(page, pathToFileURL(mockPath).href, sel.mock, width, spec.mock) : undefined;
        const ours = await capture(page, base + spec.path, sel.ours, width);
        const img = (b?: Buffer) => (b ? `<img src="data:image/png;base64,${b.toString("base64")}">` : `<div class="none">missing</div>`);
        const html = `<html><body style="margin:0;background:#888;font:600 14px system-ui;display:flex;gap:16px;align-items:flex-start;padding:12px">
          <figure style="margin:0"><figcaption style="padding:0 0 6px">MOCKUP ${width}</figcaption>${img(mock)}</figure>
          <figure style="margin:0"><figcaption style="padding:0 0 6px">BUILD ${width}${light ? " light" : ""}</figcaption>${img(ours)}</figure>
          <style>img{display:block;width:${width}px}.none{width:${width}px;padding:20px;background:#400;color:#fff}</style></body></html>`;
        await page.setViewportSize({ width: width * 2 + 40, height: 400 });
        await page.setContent(html);
        const file = join(dir, `${width}${light ? "-light" : ""}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(file);
      }
    }
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
