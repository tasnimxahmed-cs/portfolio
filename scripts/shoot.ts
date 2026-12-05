// Section screenshots for design review: mockup vs build, side by side.
// Usage: pnpm shoot <section|all> [--light] [--url=http://localhost:3000]
// Output: .screenshots/<section>/<width>[-light].png  (gitignored)
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { chromium, type Page } from "@playwright/test";

const WIDTHS = [375, 768, 1440];
const SECTIONS: Record<string, { mock: string; ours: string }> = {
  nav: { mock: "header", ours: "header" },
  hero: { mock: "section#top", ours: "#top" },
  work: { mock: "#work", ours: "#work" },
  log: { mock: "section[aria-labelledby=log]", ours: "#log" },
  music: { mock: "#music", ours: "#music" },
  lab: { mock: "#lab", ours: "#lab" },
  about: { mock: "#about", ours: "#about" },
  footer: { mock: "footer", ours: "footer" },
  page: { mock: "body", ours: "body" },
};

const args = process.argv.slice(2);
const which = args.find((a) => !a.startsWith("--")) ?? "all";
const light = args.includes("--light");
const base = args.find((a) => a.startsWith("--url="))?.slice(6) ?? "http://localhost:3000";
const mockFile = join(process.cwd(), "docs/design/home-mockup.dc.html");

// Expands the design tool's <sc-for> loops (spectrum bars, sequencer rows) with
// the same formulas as the mockup's own script, so the reference renders fully.
async function shimMockup(page: Page) {
  await page.evaluate(() => {
    const bars = document.querySelector('sc-for[list="{{bars}}"]');
    if (bars) {
      let html = "";
      for (let i = 0; i < 56; i++) {
        const h = 12 + 82 * Math.abs(Math.sin(i * 0.5 + 0.4)) * Math.exp(-i / 30) + (6 * ((i * 37) % 7)) / 7;
        html += `<div style="flex:1;height:${Math.min(100, h).toFixed(0)}%;background:${i < 12 ? "#F5B94A" : "#4A3E22"};border-radius:2px 2px 0 0"></div>`;
      }
      bars.outerHTML = html;
    }
    const rows = document.querySelector('sc-for[list="{{rows}}"]');
    if (rows) {
      const pat = [["Kick", "1000001010000010"], ["K snare", "0000100000001000"], ["PF snare", "0000000000000100"], ["Hi-hat", "1010101010101010"], ["Crash", "1000000000000000"]];
      rows.outerHTML = pat
        .map(([name, steps]) => {
          const cells = steps
            .split("")
            .map((c, j) => `<div style="flex:1;height:30px;border-radius:6px;background:${c === "1" ? "#F5B94A" : j % 4 === 0 ? "#16242A" : "#0E171B"}"></div>`)
            .join("");
          return `<div style="display:flex;align-items:center;gap:6px;min-width:640px"><span class="m" style="width:112px;flex:none;color:#93A6A0">${name}</span>${cells}</div>`;
        })
        .join("");
    }
  });
}

async function shot(page: Page, url: string, selector: string, width: number, mock: boolean) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(url, { waitUntil: "networkidle" });
  if (mock) await shimMockup(page);
  await page.evaluate(() => document.fonts.ready);
  const el = page.locator(selector).first();
  if (!(await el.count())) return undefined;
  await el.scrollIntoViewIfNeeded();
  // Lazy images (next/image) inside the section must finish before the capture.
  await el.evaluate((node) =>
    Promise.all(
      [...node.querySelectorAll("img")].map((img) => {
        img.loading = "eager";
        return img.complete ? null : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); });
      }),
    ),
  );
  // Show every reveal for a full-page capture (scrolling alone would not reach them).
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-revealed")));
  return selector === "body" ? page.screenshot({ fullPage: true }) : el.screenshot();
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: "reduce", colorScheme: light ? "light" : "dark", deviceScaleFactor: 1 });
  const page = await context.newPage();
  const names = which === "all" ? Object.keys(SECTIONS).filter((s) => s !== "page") : [which];

  for (const name of names) {
    const sel = SECTIONS[name];
    if (!sel) throw new Error(`Unknown section ${name}`);
    const dir = join(process.cwd(), ".screenshots", name);
    mkdirSync(dir, { recursive: true });
    for (const width of WIDTHS) {
      const mock = existsSync(mockFile) ? await shot(page, pathToFileURL(mockFile).href, sel.mock, width, true) : undefined;
      const ours = await shot(page, base, sel.ours, width, false);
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
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
