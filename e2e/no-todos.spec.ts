import { expect, test } from "@playwright/test";

// Runs against `next build && next start` with no VERCEL_ENV: production.
// Unfilled facts must never reach production as [TODO: …] tags (they show only
// in `next dev` and Vercel previews; see src/components/todo.tsx).

const EXTRA = ["/privacy", "/terms", "/licenses", "/orders/demo", "/no-such-page"];

test.beforeEach(({}, info) => test.skip(info.project.name !== "1440-dark", "1440-dark project only"));

test("no public route renders a [TODO tag in production", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  expect(paths.length).toBeGreaterThan(5);
  const offenders: string[] = [];
  for (const path of [...new Set([...paths, ...EXTRA])]) {
    const html = await (await request.get(path)).text();
    if (html.includes("[TODO")) offenders.push(path);
  }
  expect(offenders).toEqual([]);
});
