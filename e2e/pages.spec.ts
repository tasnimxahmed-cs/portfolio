import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const ROUTES = [
  { path: "/contact", h1: "Let's Build Something." },
  { path: "/work", h1: "All Projects" },
  { path: "/work/full-score", h1: "Full Score A Cappella" },
  { path: "/music/arrangements", h1: "Stock Arrangements" },
  { path: "/music/arrangements/erase-me", h1: "Erase Me" },
  { path: "/orders/demo", h1: "You're All Set." },
  { path: "/licenses", h1: "Licenses" },
  { path: "/privacy", h1: "Privacy" },
  { path: "/terms", h1: "Terms" },
];

async function axe(page: Page) {
  // The Turnstile widget is Cloudflare's own iframe; it is not ours to audit.
  const results = await new AxeBuilder({ page }).withTags(WCAG).exclude("[data-turnstile]").analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

for (const route of ROUTES) {
  test.describe(route.path, () => {
    test("has no axe violations, one H1 and no sideways scroll", async ({ page, isMobile }) => {
      await page.goto(route.path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.h1);
      expect(await axe(page)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // The current section is marked in the shared nav.
      // On phones the links live in the Menu sheet, which gets its own axe pass.
      if (route.path.startsWith("/work")) {
        if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
        const nav = isMobile ? page.getByRole("dialog", { name: "Menu" }) : page.getByRole("banner");
        await expect(nav.getByRole("link", { name: /^Work/ })).toHaveAttribute("aria-current", "page");
        if (isMobile) expect(await axe(page)).toEqual([]);
      }
    });
  });
}

test.describe("search visibility", () => {
  test("keeps the order demo and legal stubs out of search", async ({ page, request }) => {
    for (const path of ["/orders/demo", "/licenses", "/privacy", "/terms"]) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    }
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/work/full-score");
    expect(sitemap).toContain("/music/arrangements/erase-me");
    expect(sitemap).not.toMatch(/\/orders\/|\/licenses|\/privacy|\/terms/);
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /orders/");
  });

  test("allows Cloudflare Turnstile only on /contact", async ({ request }) => {
    const csp = async (path: string) => (await request.get(path)).headers()["content-security-policy"];
    expect(await csp("/contact")).toMatch(/frame-src https:\/\/open\.spotify\.com https:\/\/challenges\.cloudflare\.com/);
    for (const path of ["/", "/work"]) {
      const policy = await csp(path);
      expect(policy).toContain("frame-src https://open.spotify.com;");
      expect(policy).not.toContain("challenges.cloudflare.com");
    }
  });
});

test.describe("/work filters", () => {
  test("filter buttons narrow the grid and update the count", async ({ page }) => {
    await page.goto("/work");
    const titles = page.locator("main article h2");
    await expect(titles).toHaveCount(5);
    await page.getByRole("button", { name: "Audio and C++" }).click();
    await expect(page.getByRole("button", { name: "Audio and C++" })).toHaveAttribute("aria-pressed", "true");
    await expect(titles).toHaveText(["Thurman Plate"]);
    await expect(page.getByText("1 Project", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Data and Finance" }).click();
    await expect(titles).toHaveText(["HuLA · Hunter Logic App", "Evenly", "Stock Dashboard"]);
    await expect(page).toHaveURL(/\/work\?filter=data$/);
    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(titles).toHaveCount(5);
    await expect(page).toHaveURL(/\/work$/);
  });

  test("opens with the filter from the URL", async ({ page }) => {
    await page.goto("/work?filter=audio");
    await expect(page.getByRole("button", { name: "Audio and C++" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("main article h2")).toHaveText(["Thurman Plate"]);
  });
});

test.describe("/work/full-score", () => {
  test("has sections 01–09, the scale strip, no code links, and links on to HuLA", async ({ page }) => {
    await page.goto("/work/full-score");
    await expect(page.locator("article h2")).toHaveCount(9);
    await expect(page.getByRole("list", { name: "Scale" }).getByRole("listitem")).toHaveCount(5);
    await expect(page.locator("main")).not.toContainText("32 Commits");
    await expect(page.locator("main")).not.toContainText("Known Gaps");
    await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: /View Code/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Visit fullscorenyc\.com/ })).toHaveAttribute("href", "https://www.fullscorenyc.com");
    await expect(page.getByRole("navigation", { name: "Next Project" }).getByRole("link")).toHaveAttribute("href", "/work#hula");
  });
});

test.describe("/work/full-score screenshots", () => {
  test("have reserved sizes, captions, and open in a lightbox that returns focus", async ({ page }) => {
    await page.goto("/work/full-score");
    const shots = page.locator("main figure button[aria-haspopup=dialog]");
    await expect(shots).toHaveCount(6);
    for (const img of await page.locator("main figure button img").all()) {
      expect(Number(await img.getAttribute("width"))).toBeGreaterThan(0);
      expect(Number(await img.getAttribute("height"))).toBeGreaterThan(0);
    }
    await expect(page.locator("main figure figcaption").first()).toHaveText("The public ticket page. Demo data.");

    const hero = shots.first();
    await hero.click();
    const dialog = page.getByRole("dialog", { name: "The public ticket page. Demo data." });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("img")).toHaveAttribute("alt", /public ticket page/);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(hero).toBeFocused();

    await hero.click();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    await expect(hero).toBeFocused();
  });
});

test.describe("arrangements", () => {
  test("production hides filter groups that match nothing, and the sidebar with them", async ({ page }) => {
    await page.goto("/music/arrangements");
    const cards = page.locator("main article");
    await expect(cards).toHaveCount(3);
    // Every difficulty and feature is still unfilled, so every group counts 0.
    await expect(page.getByRole("complementary", { name: "Filters" })).toHaveCount(0);
    await expect(page.getByLabel("Search")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("(0)");
    await expect(page.getByLabel("Sort")).toBeVisible();
    // The cards take the full width of the catalog.
    const catalog = (await page.getByRole("region", { name: "Catalog" }).boundingBox())!;
    const card = (await cards.first().boundingBox())!;
    expect(card.width).toBeGreaterThan(catalog.width - 60);
    await expect(page.getByText("Details Coming Soon").first()).toBeVisible();
  });

  test("detail page has a disabled checkout and no price", async ({ page }) => {
    await page.goto("/music/arrangements/erase-me");
    await expect(page.getByRole("button", { name: "Checkout Coming Soon" })).toBeDisabled();
    await expect(page.getByRole("link", { name: /Get Notified or Ask a Question/ })).toHaveAttribute("href", "/contact?topic=commission");
    await expect(page.locator("main")).not.toContainText("$");
  });
});

test.describe("/contact", () => {
  test("preselects the topic from ?topic= and uses the amber button for commissions", async ({ page }) => {
    await page.goto("/contact?topic=commission");
    await expect(page.getByRole("radio", { name: "Arrangement Commission" })).toBeChecked();
    await expect(page.getByLabel("Group Name")).toBeVisible();
    await expect(page.getByLabel("Company")).toHaveCount(0);
    const send = page.getByRole("button", { name: "Send Message" });
    await expect(send).toHaveClass(/bg-ch2/);
  });

  test("switching topics swaps the fields and keeps what was typed", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByRole("radio", { name: "Job Opportunity" })).toBeChecked();
    await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
    await expect(page.getByLabel("Company")).toBeVisible();
    await page.getByText("Something Else").click();
    await expect(page.getByLabel("Company")).toHaveCount(0);
    await expect(page.getByLabel("Group Name")).toHaveCount(0);
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Ada Lovelace");
    await expect(page.getByRole("button", { name: "Send Message" })).toHaveClass(/bg-ch1/);
  });

  test("shows inline errors and focuses the first one", async ({ page }) => {
    await page.goto("/contact?topic=commission");
    await expect(page.getByRole("radio", { name: "Arrangement Commission" })).toBeChecked();
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByRole("button", { name: "Send Message" }).click();
    const name = page.getByLabel("Name", { exact: true });
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contact-name-error")).toHaveText("Enter your name.");
    await expect(page.locator("#contact-email-error")).toHaveText("Enter a valid email address.");
    await expect(page.locator("#contact-deadline-error")).toHaveText("Pick a deadline.");
    // What was typed survives the failed send.
    await expect(page.getByLabel("Email")).toHaveValue("not-an-email");
    expect(await axe(page)).toEqual([]);
  });

  test("the honeypot quietly drops bot submissions", async ({ page }) => {
    await page.goto("/contact?topic=other");
    // The ?topic= form replaces the prerendered one on hydration; type into the final one.
    await expect(page.getByRole("radio", { name: "Something Else" })).toBeChecked();
    await page.locator('input[name="website"]').fill("https://spam.example", { force: true });
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByRole("heading", { name: "Message Received." })).toBeVisible();
  });

  test("sends a valid message and shows the success state", async ({ page }, info) => {
    // One real send per run: every project shares one IP, and the visitor limit is 5 per hour.
    test.skip(info.project.name !== "1440-dark", "Sends once per run");
    await page.goto("/contact?topic=other");
    await expect(page.getByRole("radio", { name: "Something Else" })).toBeChecked();
    await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Message").fill("Hello from the end-to-end test.");
    // Turnstile's always-pass test key fills its hidden token in a second or two.
    await expect(page.locator('input[name="cf-turnstile-response"]')).not.toHaveValue("", { timeout: 20_000 });
    await page.getByRole("button", { name: "Send Message" }).click();
    const done = page.getByRole("heading", { name: "Message Received." });
    await expect(done).toBeVisible({ timeout: 15_000 });
    await expect(done).toBeFocused();
    await expect(page.getByText("Thanks. You'll hear back at the email you gave.")).toBeVisible();
  });
});
