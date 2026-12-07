import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has no axe violations (WCAG 2.2 AA)", async ({ page }) => {
    // Let any heading decode finish, so contrast is checked on the final state.
    await expect(page.locator(".is-decoding")).toHaveCount(0);
    const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
  });

  test("shows name, role and Resume above the fold", async ({ page }) => {
    const fold = page.viewportSize()!.height;
    for (const locator of [
      page.getByRole("heading", { level: 1, name: "Tasnim Ahmed" }),
      page.getByText("Full-stack software engineer in NYC.", { exact: false }).first(),
      page.getByRole("banner").getByRole("link", { name: "Resume" }),
    ]) {
      await expect(locator).toBeVisible();
      const box = await locator.boundingBox();
      expect(box!.y).toBeLessThan(fold);
    }
    await expect(page.getByRole("banner").getByRole("link", { name: "Resume" })).toHaveAttribute("href", "/resume.pdf");
  });

  test("never scrolls sideways", async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("lists the three featured projects in order", async ({ page }) => {
    const titles = page.locator("#work article h3");
    await expect(titles).toHaveText(["Full Score A Cappella", "HuLA · Hunter Logic App", "Thurman Plate"]);
  });

  test("keeps sound off until a click, and remembers the choice", async ({ page }) => {
    const toggle = page.getByRole("button", { name: /^Sound (On|Off)$/ });
    await expect(toggle).toHaveText("Sound Off");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveText("Sound On");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.getByRole("button", { name: "Sound On" })).toBeVisible();
  });

  test("loads no third-party code or audio on first paint", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      const url = new URL(r.url());
      if (!url.protocol.startsWith("http")) return; // data: and blob: URLs are local
      if (url.hostname !== "localhost" || url.pathname.startsWith("/audio/")) external.push(r.url());
    });
    await page.reload();
    // Deterministic settle (networkidle is flaky under parallel load): images done, then 750 ms.
    await page.waitForFunction(() => [...document.images].every((img) => img.complete || img.loading === "lazy"));
    await page.waitForTimeout(750);
    expect(external, `unexpected requests: ${external.join(", ")}`).toEqual([]);
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("mounts the Spotify player as the card scrolls near, without a click", async ({ page }) => {
    await expect(page.locator("iframe")).toHaveCount(0);
    const slot = page.getByText("Loads Itself as You Scroll Near").locator("..");
    await slot.scrollIntoViewIfNeeded();
    const before = await slot.boundingBox();
    const frame = page.locator("iframe[title='Spotify player: Falling with Full Score']");
    await expect(frame).toHaveAttribute("src", "https://open.spotify.com/embed/album/3DZ9IbIAfWmvgeXRtnjklT");
    // The player fills the skeleton's slot, which keeps its size: no layout shift.
    const after = await slot.boundingBox();
    expect(Math.round(after!.height)).toBe(152);
    expect(after!.height).toBeCloseTo(before!.height, 1);
    // DESIGN.md §4: below 152px Spotify drops to its 80px compact player.
    const height = await frame.evaluate((el) => el.getBoundingClientRect().height);
    expect(height).toBe(152);
    await expect(frame).toHaveAttribute("height", "152");
  });

  test("plays the hero pads and toggles the beat", async ({ page }) => {
    const audio: string[] = [];
    page.on("request", (r) => r.url().includes("/audio/vp/web/") && audio.push(new URL(r.url()).pathname));
    const pads = page.getByRole("group", { name: "Play My Samples" });
    await pads.getByRole("button", { name: /CH2 Snare/ }).click();
    await expect.poll(() => audio.some((u) => u.includes("k-snare"))).toBe(true);
    await expect(page.getByRole("button", { name: "Sound On" })).toBeVisible();

    const beat = page.getByRole("button", { name: /Play Beat/ });
    await expect(beat).toHaveAttribute("aria-keyshortcuts", "Space");
    await beat.click();
    await expect(beat).toHaveAttribute("aria-pressed", "true");
    await beat.click();
    await expect(beat).toHaveAttribute("aria-pressed", "false");
  });

  test("plays pads from the keyboard only while the scope has focus", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Keyboard test");
    const audio: string[] = [];
    page.on("request", (r) => r.url().includes("/audio/vp/web/") && audio.push(new URL(r.url()).pathname));
    const beat = page.getByRole("button", { name: /Play Beat/ });
    // From the page itself, letters and Space stay the browser's (WCAG 2.1.4).
    await page.locator("body").click({ position: { x: 5, y: 600 } });
    await page.keyboard.press("h");
    await page.keyboard.press("Space");
    await page.waitForTimeout(300);
    expect(audio).toEqual([]);
    await expect(beat).toHaveAttribute("aria-pressed", "false");
    // After clicking the scope, they play.
    await page.locator("#top .scope-root").click({ position: { x: 5, y: 40 } });
    await page.keyboard.press("h");
    await expect.poll(() => audio.some((u) => u.includes("hi-hat"))).toBe(true);
    await page.keyboard.press("Space");
    await expect(beat).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(beat).toHaveAttribute("aria-pressed", "false");
  });

  test("remembers the footer motion choice", async ({ page }) => {
    const toggle = page.getByRole("button", { name: /^Motion: (Full|Calm)$/ });
    const before = (await toggle.textContent())!;
    await toggle.click();
    const after = before.includes("Full") ? "Motion: Calm" : "Motion: Full";
    await expect(toggle).toHaveText(after);
    await page.reload();
    await expect(page.getByRole("button", { name: after })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-motion", after.endsWith("Calm") ? "calm" : "full");
  });

  test("has a working skip link", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Keyboard test");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to Content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });

  test("publishes Person JSON-LD", async ({ page }) => {
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(json!)).toMatchObject({ "@type": "Person", name: "Tasnim Ahmed" });
  });
});

test("shows the trace without animation when motion is reduced", async ({ page }, info) => {
  test.skip(info.project.name !== "reduced-motion", "Reduced-motion project only");
  await page.goto("/");
  const clip = await page.locator("#scope-ch1").evaluate((el) => getComputedStyle(el).clipPath);
  // Fully drawn: no clip, or an inset whose values are all zero (e.g. "inset(0px 0% 0px 0px)").
  const values = clip.match(/-?\d+(\.\d+)?/g) ?? [];
  expect(clip === "none" || values.every((v) => Number(v) === 0), `clip-path was ${clip}`).toBe(true);
  await page.mouse.wheel(0, 3000);
  await expect(page.locator("#music .card").first()).toHaveCSS("opacity", "1");
});

test("returns a styled 404 for unknown pages", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test("sends the security headers", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).toContain("frame-src https://open.spotify.com");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
});
