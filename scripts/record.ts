// Review captures for a release: full-motion page screenshots, a reduced-motion
// home page, a /work card hover and two videos.
//
//   pnpm record --url=http://localhost:3120 --out=docs/review/v1.2
//   flags: --only=pages|extras|videos
//
// Page shots are stitched from viewport-sized tiles taken while scrolling, so
// scroll-driven states (the band, rules, reveals) look as they do to a reader;
// a fullPage capture would stretch the viewport and show none of them.
import { mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";

import { type Browser, chromium, type Page } from "@playwright/test";

const args = process.argv.slice(2);
const flag = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const base = flag("url") ?? "http://localhost:3000";
const out = join(process.cwd(), flag("out") ?? "docs/review/latest");

const PAGES: [string, string][] = [
  ["home", "/"],
  ["work", "/work"],
  ["case", "/work/full-score"],
  ["arrangements", "/music/arrangements"],
  ["arrangement", "/music/arrangements/erase-me"],
  ["contact", "/contact"],
];
const VIEWPORTS = [
  { width: 375, height: 812, isMobile: true, hasTouch: true },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const files: string[] = [];
const log = (file: string) => {
  files.push(file);
  console.log(file);
};

async function ready(page: Page, path: string) {
  await page.goto(base + path, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page
    .waitForFunction(() => document.documentElement.dataset.experience === "on", null, { timeout: 5000 })
    .catch(() => undefined);
  await wait(1200); // the hero boot and lazy islands
}

/** Scrolls the page a viewport at a time and stacks the tiles into one image. */
async function stitched(page: Page, file: string) {
  const { innerHeight: vh, scrollHeight } = await page.evaluate(() => ({
    innerHeight: window.innerHeight,
    scrollHeight: document.documentElement.scrollHeight,
  }));
  const width = page.viewportSize()!.width;
  // The case study's reading-progress bar is fixed to the viewport top, so every
  // tile would show it at a new length: hidden here, captured on its own in extras.
  await page.addStyleTag({ content: ".reading-progress { visibility: hidden !important; }" });
  const tiles: { top: number; png: string }[] = [];
  for (let y = 0; ; y += vh) {
    const top = Math.min(y, scrollHeight - vh);
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), top);
    await wait(950); // count-ups (900 ms) and the spectrum rise finish
    tiles.push({ top, png: (await page.screenshot()).toString("base64") });
    if (top >= scrollHeight - vh) break;
  }
  const html = `<html><body style="margin:0;position:relative;width:${width}px;height:${scrollHeight}px">${tiles
    .map((t) => `<img src="data:image/png;base64,${t.png}" style="position:absolute;left:0;top:${t.top}px;width:${width}px">`)
    .join("")}</body></html>`;
  const composer = await page.context().browser()!.newPage({ viewport: { width, height: vh } });
  await composer.setContent(html);
  await composer.waitForFunction(() => [...document.images].every((i) => i.complete));
  await composer.screenshot({ path: file, fullPage: true });
  await composer.close();
  log(file);
}

async function pages(browser: Browser) {
  for (const viewport of VIEWPORTS) {
    const { isMobile, hasTouch, ...size } = viewport;
    const context = await browser.newContext({ viewport: size, isMobile, hasTouch, colorScheme: "dark", deviceScaleFactor: 1 });
    const page = await context.newPage();
    for (const [name, path] of PAGES) {
      await ready(page, path);
      await stitched(page, join(out, `${name}-${size.width}.png`));
    }
    await context.close();
  }
}

async function extras(browser: Browser) {
  // Reduced motion: every effect shows its end state.
  const calm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", colorScheme: "dark" });
  const calmPage = await calm.newPage();
  await ready(calmPage, "/");
  await stitched(calmPage, join(out, "home-1440-reduced-motion.png"));
  await calm.close();

  // The case study's reading-progress bar mid-scroll: one 2px line at the viewport top.
  const reading = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
  const readingPage = await reading.newPage();
  await ready(readingPage, "/work/full-score");
  await readingPage.evaluate(() => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.4, behavior: "instant" }));
  await wait(400);
  const readingFile = join(out, "case-1440-reading-progress.png");
  await readingPage.screenshot({ path: readingFile });
  log(readingFile);
  await reading.close();

  // A /work card under the pointer (border, lift, spotlight, drifting wave, filled number, arrow).
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await ready(page, "/work");
  // Scroll first, then hover, then capture the viewport as is: an element
  // screenshot would scroll again and move another card under the pointer.
  const grid = page.getByRole("main").locator("ul.grid");
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), (await grid.evaluate((el) => el.getBoundingClientRect().top + scrollY)) - 24);
  await wait(400);
  const card = page.getByRole("main").locator(".work-card").first();
  const box = (await card.locator("h2").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2, { steps: 8 });
  await wait(900);
  const file = join(out, "work-1440-card-hover.png");
  await page.screenshot({ path: file });
  log(file);
  await ctx.close();
}

async function video(browser: Browser, name: string, run: (page: Page) => Promise<void>) {
  const dir = join(out, ".video");
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  await run(page);
  const path = await page.video()!.path();
  await ctx.close();
  const file = join(out, `${name}.webm`);
  renameSync(path, file);
  log(file);
}

/** Scrolls at a steady reading pace (px per second) to the bottom. */
async function slowScroll(page: Page, speed: number) {
  // A string, so the bundler's helpers (e.g. __name) never reach the page.
  await page.evaluate(`new Promise((done) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    let last = performance.now();
    const step = (now) => {
      const y = Math.min(max, scrollY + (${speed} * (now - last)) / 1000);
      last = now;
      window.scrollTo({ top: y, behavior: "instant" });
      if (y >= max) return done();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  })`);
}

async function main() {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const only = flag("only"); // pages | extras | videos
  if (!only || only === "pages") await pages(browser);
  if (!only || only === "extras") await extras(browser);
  if (only && only !== "videos") {
    await browser.close();
    return;
  }

  await video(browser, "home-scroll-1440", async (page) => {
    await ready(page, "/");
    await wait(1500);
    await slowScroll(page, 700);
    await wait(1500);
  });

  await video(browser, "nav-home-work-case-arrangements-1440", async (page) => {
    await ready(page, "/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("link", { name: "Work" }).click();
    await page.waitForURL(/\/work$/);
    await wait(1600);
    const card = page.getByRole("main").locator(".work-card").first();
    const box = (await card.locator("h2").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
    await wait(1200);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForURL(/\/work\/full-score$/);
    await wait(2000);
    await nav.getByRole("link", { name: "Music" }).click();
    await page.waitForURL(/\/music\/arrangements$/);
    await wait(2000);
  });

  await browser.close();
  console.log(`\n${files.length} files in ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
