import { expect, test } from "@playwright/test";

// Below 768px the nav is the logo, Resume and a Menu button that opens a
// full-screen modal sheet (src/components/mobile-menu.tsx).

test.describe("mobile menu", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "Phones only"));

  test("keeps the closed nav to one row with Resume and Menu", async ({ page }) => {
    await page.goto("/");
    const banner = page.getByRole("banner");
    expect((await banner.boundingBox())!.height).toBeLessThan(100);
    await expect(banner.getByRole("link", { name: "Resume" })).toBeVisible();
    const menu = banner.getByRole("button", { name: "Menu" });
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveAttribute("aria-controls", "mobile-menu");
    await expect(banner.getByRole("link", { name: "Work" })).toBeHidden();
  });

  test("opens a sheet that holds focus and scroll, closes on Esc and returns focus", async ({ page }) => {
    await page.goto("/work");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    const sheet = page.getByRole("dialog", { name: "Menu" });
    await expect(sheet).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(sheet.getByRole("link")).toHaveText([/Work/, /Music/, /Lab/, /About/, /Contact/]);
    await expect(sheet.getByRole("link", { name: /Work/ })).toHaveAttribute("aria-current", "page");
    await expect(sheet.getByRole("button", { name: /^Sound (On|Off)$/ })).toBeVisible();
    await expect(sheet.getByRole("button", { name: /^Motion: (Full|Calm)$/ })).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    // Tab never leaves the sheet.
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Tab");
      expect(await sheet.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
  });

  test("closes when a link is followed", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: /Contact/ }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("appears instantly when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    const duration = await page.locator("#mobile-menu").evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeLessThan(0.001);
  });
});

test("leaves the desktop nav unchanged from 768px", async ({ page, isMobile }) => {
  test.skip(!!isMobile, "768px and up");
  await page.goto("/");
  const banner = page.getByRole("banner");
  await expect(banner.getByRole("button", { name: "Menu" })).toBeHidden();
  for (const name of ["Work", "Music", "Lab", "About", "Contact"]) {
    await expect(banner.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(banner.getByRole("button", { name: /^Sound (On|Off)$/ })).toBeVisible();
});
