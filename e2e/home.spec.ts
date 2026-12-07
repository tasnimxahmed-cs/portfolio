import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has no axe violations (WCAG 2.2 AA)", async ({ page }) => {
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

  test("keeps sound off until a click, and remembers the choice", async ({ page, isMobile }) => {
    // On phones the Sound toggle lives in the Menu sheet.
    const openMenu = async () => isMobile && (await page.getByRole("button", { name: "Menu" }).click());
    await openMenu();
    const toggle = page.getByRole("button", { name: /^Sound (On|Off)$/ });
    await expect(toggle).toHaveText("Sound Off");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveText("Sound On");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await openMenu();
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

  test("plays my beatbox phrase from one control, after a click", async ({ page }) => {
    const audio: string[] = [];
    page.on("request", (r) => r.url().includes("/audio/") && audio.push(new URL(r.url()).pathname));
    const scope = page.locator("#top .scope-root");
    // DESIGN.md §9.3: one control, no pads, no shortcuts.
    await expect(scope.getByRole("button")).toHaveCount(1);
    const hear = scope.getByRole("button", { name: "Hear my beatbox: a 2-bar phrase made from my own samples" });
    await expect(hear).toHaveText("▶Hear My Beatbox");
    await expect(hear).not.toHaveAttribute("aria-keyshortcuts", /.*/);
    await page.waitForTimeout(300);
    expect(audio).toEqual([]);

    await hear.click();
    const control = scope.locator(".scope-play");
    await expect(control).toHaveAttribute("data-playing", "true");
    await expect(control).toHaveAccessibleName("Stop my beatbox");
    await expect(control).toHaveText("■Stop");
    await expect.poll(() => audio.some((u) => /\/audio\/vp\/web\/phrase\.(ogg|m4a)$/.test(u))).toBe(true);
    await expect(page.getByRole("button", { name: "Sound On", includeHidden: true }).first()).toBeAttached();
    await control.click();
    await expect(control).not.toHaveAttribute("data-playing", /.*/);
    await expect(hear).toHaveText("▶Hear My Beatbox");
  });

  test("returns to Hear My Beatbox when the phrase ends", async ({ page }) => {
    const control = page.locator("#top .scope-play");
    await control.click();
    await expect(control).toHaveAttribute("data-playing", "true");
    // The phrase is 2 bars at 96 BPM: 5 s.
    await expect(control).not.toHaveAttribute("data-playing", /.*/, { timeout: 15_000 });
    await expect(control).toHaveAccessibleName(/^Hear my beatbox/);
  });

  test("reads the trace under the pointer with the probe", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "The probe is for fine pointers only");
    const scope = page.locator("#top .scope-root");
    const probe = scope.locator(".scope-probe");
    await expect(scope).toHaveCSS("cursor", "crosshair");
    await expect(probe).toHaveCSS("opacity", "0");
    const box = (await scope.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5);
    await expect(probe).toHaveCSS("opacity", "1");
    await expect(probe).toHaveText(/^t \d+ ms · [+−]\d\.\d\d$/);
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height + 200);
    await expect(probe).toHaveCSS("opacity", "0");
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
  const clip = await page.locator(".scope-static").evaluate((el) => getComputedStyle(el).clipPath);
  // Fully drawn: no clip, or an inset whose values are all zero (e.g. "inset(0px 0% 0px 0px)").
  const values = clip.match(/-?\d+(\.\d+)?/g) ?? [];
  expect(clip === "none" || values.every((v) => Number(v) === 0), `clip-path was ${clip}`).toBe(true);
  // No idle drift, and no scroll-linked flatline.
  await expect(page.locator(".scope-drift").first()).toHaveCSS("animation-name", "none");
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
