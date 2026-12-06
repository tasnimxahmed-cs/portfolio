import { expect, type Page, test } from "@playwright/test";

// DESIGN.md §9: the Experience Layer. Effects load after first paint, and
// none of them run under reduced motion or Calm.

async function settled(page: Page) {
  // The loader waits for idle (or 1.5 s), then imports the effects.
  await page.waitForFunction(() => document.documentElement.dataset.experience === "on", null, { timeout: 5000 });
}

test.describe("full motion, desktop", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "1440-dark", "1440-dark project only"));

  test("draws the signal thread with one node per section", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const sections = await page.locator("[data-thread]").count();
    await expect(page.locator(".signal-thread")).toHaveCount(1);
    await expect(page.locator(".signal-node")).toHaveCount(sections);
    await expect(page.locator(".signal-hairline")).toHaveCount(0);
  });

  test("decodes headings and counts stats up to their real text", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await page.locator("#work").scrollIntoViewIfNeeded();
    await expect(page.locator(".is-decoding")).toHaveCount(0);
    await expect(page.locator("#work h2")).toHaveText("Selected Work");
    const stat = page.locator("[data-countup]").first();
    await expect(stat).toHaveText("235+");
  });

  test("wipes between routes with the channel switch", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await page.evaluate(() => {
      const w = window as unknown as { wipes: string[] };
      w.wipes = [];
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = ((arg: Parameters<typeof start>[0]) => {
        const t = start(arg);
        void t.ready.then(() => {
          for (const a of document.getAnimations()) if (a instanceof CSSAnimation) w.wipes.push(a.animationName);
        });
        return t;
      }) as typeof document.startViewTransition;
    });
    await page.getByRole("banner").getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { wipes: string[] }).wipes)).toContain("channel-wipe");
  });

  test("number keys play samples and pulse the page while sound is on", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const hint = page.getByText("Press 1–8");
    await expect(hint).toBeHidden();
    await page.getByRole("button", { name: "Sound Off" }).click();
    await expect(hint).toBeVisible();
    await page.evaluate(() => {
      const w = window as unknown as { peak: number };
      w.peak = 0;
      const tick = () => {
        w.peak = Math.max(w.peak, Number(document.querySelector<HTMLElement>(".sound-pill")?.style.getPropertyValue("--pulse") || 0));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.locator("body").click({ position: { x: 5, y: 600 } });
    await page.keyboard.press("1");
    await expect.poll(() => page.evaluate(() => (window as unknown as { peak: number }).peak)).toBeGreaterThan(0.05);
    // Back to rest once the sample's tail has passed.
    await expect.poll(() => page.locator("html").getAttribute("data-pulsing"), { timeout: 5000 }).toBeNull();
    // Typing never triggers samples.
    await page.goto("/contact");
    await page.getByLabel("Name", { exact: true }).fill("123");
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("123");
  });
});

test("uses the progress hairline under 1280px", async ({ page }, info) => {
  test.skip(info.project.name !== "375-dark", "375-dark project only");
  await page.goto("/");
  await settled(page);
  await expect(page.locator(".signal-thread")).toHaveCount(0);
  await expect(page.locator(".signal-hairline")).toHaveCount(1);
});

test("runs no effects when motion is reduced", async ({ page }, info) => {
  test.skip(info.project.name !== "reduced-motion", "Reduced-motion project only");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "calm");
  await expect(page.locator("html")).not.toHaveAttribute("data-boot", /.*/);
  await settled(page);
  // Calm keeps a fully drawn thread at desktop width and no hairline.
  await expect(page.locator(".signal-hairline")).toHaveCount(0);
  await expect(page.locator(".decode-overlay")).toHaveCount(0);
  await expect(page.locator('[data-rule="pending"]')).toHaveCount(0);
  await expect(page.locator("[data-countup]").first()).toHaveText("235+");
  const offset = await page.locator(".signal-thread-live").evaluate((el) => getComputedStyle(el).strokeDashoffset);
  expect(Number.parseFloat(offset)).toBe(0);
});
