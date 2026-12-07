import { expect, type Locator, type Page, test } from "@playwright/test";

// DESIGN.md §9.8 hover, focus and cursor system. Hover effects need a fine
// pointer, so most of these run on the 1440 dark project; the reduced-motion
// project checks that Calm keeps the color changes and drops the movement.

async function settled(page: Page) {
  await page.waitForFunction(() => document.documentElement.dataset.experience === "on", null, { timeout: 5000 });
}
const style = (el: Locator, prop: string) => el.evaluate((node, prop) => getComputedStyle(node).getPropertyValue(prop), prop);
const live = (page: Page) => page.getByRole("main");
/** Moves the real mouse to an element's center (the stretched link covers card text, by design). */
async function pointAt(page: Page, el: Locator) {
  await el.scrollIntoViewIfNeeded();
  const box = (await el.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  return box;
}

test.describe("cards", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "1440-dark", "1440-dark project only"));

  test("a /work card lifts, lights and plays its waveform on hover, and the whole card is the link", async ({ page }) => {
    await page.goto("/work");
    await settled(page);
    const card = live(page).locator(".work-card").first();
    await pointAt(page, card.locator("h2"));
    await expect.poll(() => style(card, "translate")).toBe("0px -2px");
    expect(await style(card, "border-top-color")).toMatch(/\/ 0\.55\)$/);
    expect(await style(card.locator(".card-num"), "color")).toBe("rgb(110, 245, 194)");
    expect(await card.locator(".wave-track").evaluate((el) => el.getAnimations()[0]?.playState)).toBe("running");
    expect(await card.locator(".card-spot").evaluate((el) => el.style.getPropertyValue("--mx"))).toMatch(/^\d+px$/);
    expect(await style(card.locator(".stretched .link-arrow"), "translate")).toBe("3px");

    // Clicking the card's title text follows its primary link.
    await page.mouse.down();
    await page.mouse.up();
    await expect(page).toHaveURL(/\/work\/full-score$/);
  });

  test("keyboard focus on the primary link gives the card the same look", async ({ page }) => {
    await page.goto("/work");
    // The first card's primary link is the next stop after the last filter.
    await live(page).getByRole("button", { name: "Audio and C++" }).focus();
    await page.keyboard.press("Tab");
    const card = live(page).locator(".work-card").first();
    await expect(card.locator(".stretched")).toBeFocused();
    await expect.poll(() => style(card, "translate")).toBe("0px -2px");
    expect(await style(card, "border-top-color")).toMatch(/\/ 0\.55\)$/);
  });

  test("secondary links sit above the stretched link and keep their own destination", async ({ page }) => {
    await page.goto("/work");
    const card = live(page).locator(".work-card").first();
    const secondary = card.locator("a.above").first();
    await expect(secondary).toHaveAttribute("href", /^https:\/\//);
    const hit = await secondary.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === el || el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    });
    expect(hit).toBe(true);
  });

  test("home rows and arrangement cards use the same pattern", async ({ page }) => {
    await page.goto("/");
    const rows = live(page).locator(".project-row");
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0).locator(".stretched")).toHaveAttribute("href", "/work/full-score");
    await expect(rows.nth(1).locator(".stretched")).toHaveAttribute("href", "https://hunterlogic.org/");

    await page.goto("/music/arrangements");
    const card = live(page).locator(".hover-card").first();
    await expect(card).toHaveAttribute("data-ch", "ch2");
    await expect(card.locator(".stretched")).toHaveAttribute("href", /^\/music\/arrangements\/.+/);
    await expect(card.locator(".above button")).toBeDisabled();
    await pointAt(page, card.locator("h2"));
    await expect.poll(() => style(card, "border-top-color")).toMatch(/\/ 0\.55\)$/);
  });
});

test.describe("filters, nav and footer", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "1440-dark", "1440-dark project only"));

  test("the active filter pill slides to the new option and the list reflows", async ({ page }) => {
    await page.goto("/work");
    await page.waitForLoadState("networkidle");
    const target = live(page).getByRole("button", { name: "Audio and C++" });
    const end = (await target.boundingBox())!;
    // Record the pill's x every frame inside the page, so a slow round trip
    // from the test runner can't miss the start of the slide.
    await page.evaluate(() => {
      const xs: number[] = [];
      (window as unknown as { pillXs: number[] }).pillXs = xs;
      const tick = () => {
        const pill = document.querySelector('main:not([style*="display: none"]) button[aria-pressed="true"] span[aria-hidden]');
        if (pill) xs.push(pill.getBoundingClientRect().x);
        if (xs.length < 30) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await target.click();
    const pill = target.locator("span[aria-hidden]");
    // It starts left of its new home (where "All" was) and travels right.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { pillXs: number[] }).pillXs.length))
      .toBeGreaterThanOrEqual(10);
    const xs = await page.evaluate(() => (window as unknown as { pillXs: number[] }).pillXs);
    expect(Math.min(...xs)).toBeLessThan(end.x - 20);
    // The pill sits inside the button's 1px border.
    await expect.poll(async () => Math.abs((await pill.boundingBox())!.x - (end.x + 1))).toBeLessThan(0.5);
    await expect(live(page).locator("ul.grid > li")).toHaveCount(1);
    await expect(page).toHaveURL(/\?filter=audio$/);
  });

  test("the nav marks the current page with a sliding indicator and draws underlines", async ({ page }) => {
    await page.goto("/work");
    const nav = page.getByRole("navigation", { name: "Main" });
    const indicator = nav.locator('[aria-current="page"] .nav-indicator');
    await expect(indicator).toHaveCount(1);
    expect(await style(indicator, "view-transition-name")).toBe("nav-indicator");
    const contact = nav.getByRole("link", { name: "Contact" });
    await contact.hover();
    await expect.poll(() => contact.evaluate((el) => getComputedStyle(el, "::after").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
    await page.locator(".logo-link").hover();
    expect(await page.locator(".logo-wave").evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName))).toContain("logo-trace");
  });

  test("the footer email copies itself and says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    const copy = page.getByRole("button", { name: /^Copy .+@.+/ });
    await copy.click();
    await expect(copy).toHaveAttribute("data-copied", "true");
    await expect(page.getByText("Email address copied")).toBeAttached();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/);
    await expect(copy).not.toHaveAttribute("data-copied", /.*/, { timeout: 2500 });
    await expect(page.getByRole("link", { name: "Mail" })).toHaveAttribute("href", /^mailto:/);
  });

  test("the moon shows its tooltip on focus and Escape hides it", async ({ page }) => {
    await page.goto("/");
    const moon = page.locator(".moon");
    const tip = page.getByRole("tooltip");
    await expect(tip).toHaveText(/^(New Moon|Waxing Crescent|First Quarter|Waxing Gibbous|Full Moon|Waning Gibbous|Last Quarter|Waning Crescent) · \d+% Lit · Full Moon (in \d+ Days?|Tonight)$/);
    await moon.focus();
    await expect.poll(() => style(tip, "opacity")).toBe("1");
    await page.keyboard.press("Escape");
    await expect.poll(() => style(tip, "opacity")).toBe("0");
  });

  test("the spectrum lifts under the pointer and settles on leave", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const spectrum = live(page).locator("[data-spectrum]");
    await spectrum.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const box = (await spectrum.boundingBox())!;
    const bars = spectrum.locator("> *");
    const count = await bars.count();
    const at = 20;
    await page.mouse.move(box.x + ((at + 0.5) / count) * box.width, box.y + box.height / 2);
    await page.mouse.move(box.x + ((at + 0.5) / count) * box.width + 1, box.y + box.height / 2);
    await expect.poll(() => bars.nth(at).evaluate((el) => Number(el.style.getPropertyValue("--lift")))).toBeGreaterThan(1.55);
    expect(Number(await bars.nth(at + 3).evaluate((el) => el.style.getPropertyValue("--lift")))).toBeGreaterThan(1);
    expect(await bars.nth(at + 8).evaluate((el) => el.style.getPropertyValue("--lift"))).toBe("");
    await page.mouse.move(box.x + box.width / 2, box.y - 200);
    await expect.poll(() => bars.nth(at).evaluate((el) => el.style.getPropertyValue("--lift"))).toBe("");
  });
});

test.describe("audit fixes", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "1440-dark", "1440-dark project only"));

  test("pressing anywhere on an arrangement card opens it, corners included", async ({ page }) => {
    await page.goto("/music/arrangements");
    const card = live(page).locator(".hover-card").first();
    const href = await card.locator(".stretched").getAttribute("href");
    const box = (await card.boundingBox())!;
    // Near the top-left corner, away from the link and the player.
    await page.mouse.move(box.x + 14, box.y + 14);
    await page.mouse.down();
    await page.waitForTimeout(120);
    await page.mouse.up();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test("the catalog keeps its search and sort in the URL", async ({ page }) => {
    // Production hides the search box while every filter is empty; links with ?q= still apply.
    await page.goto("/music/arrangements?q=moon&sort=title");
    await expect(page.getByRole("combobox", { name: "Sort" })).toHaveValue("title");
    await expect(live(page).getByText("1 Arrangement", { exact: true })).toBeVisible();
    await page.goto("/music/arrangements");
    await page.getByRole("combobox", { name: "Sort" }).selectOption("title");
    await expect(page).toHaveURL(/[?&]sort=title/);
    await expect(live(page).getByText("3 Arrangements", { exact: true })).toBeVisible();
  });

  test("the sound pill's meters follow the pulse", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^Sound/ }).click();
    // The header's pill (the Menu sheet holds a second one for phones).
    const pill = page.locator(".sound-pill").first();
    const bar = pill.locator(".sound-meters > i").nth(1);
    const rest = await style(bar, "transform");
    await pill.evaluate((el) => el.style.setProperty("--pulse", "1"));
    await expect.poll(() => style(bar, "transform")).not.toBe(rest);
  });
});

test("Calm keeps the channel band a normal section", async ({ page }, info) => {
  test.skip(info.project.name !== "reduced-motion", "Reduced-motion project only");
  await page.goto("/");
  const band = page.locator(".channel-band");
  expect(await style(band.locator(".channel-band-inner"), "position")).not.toBe("sticky");
  const h = (await band.boundingBox())!.height;
  expect(h).toBeLessThan(900 * 1.2);
});

test("Calm keeps hover color and drops the movement", async ({ page }, info) => {
  test.skip(info.project.name !== "reduced-motion", "Reduced-motion project only");
  await page.goto("/work");
  const card = live(page).locator(".work-card").first();
  await pointAt(page, card.locator("h2"));
  await expect.poll(() => style(card, "border-top-color")).toMatch(/\/ 0\.55\)$/);
  expect(await style(card, "translate")).toBe("none");
  expect(await style(card.locator(".card-spot"), "opacity")).toBe("0");
  expect(await card.locator(".wave-track").evaluate((el) => el.getAnimations().length)).toBe(0);

  // The filter pill jumps straight to its new option.
  const target = live(page).getByRole("button", { name: "Audio and C++" });
  const end = (await target.boundingBox())!;
  await target.click();
  await page.waitForTimeout(50);
  expect(Math.abs((await target.locator("span[aria-hidden]").boundingBox())!.x - (end.x + 1))).toBeLessThan(0.5);
});
