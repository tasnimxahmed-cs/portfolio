import { expect, type Page, test } from "@playwright/test";

// DESIGN.md §9 (Experience Layer v2). Effects load after first paint, and
// none of them run under reduced motion or Calm.

async function settled(page: Page) {
  // The loader waits for idle (or 1.5 s), then imports the effects.
  await page.waitForFunction(() => document.documentElement.dataset.experience === "on", null, { timeout: 5000 });
}

type Seen = { name: string; pseudo: string; duration: number; delay: number };

/** Records every animation on view-transition pseudo-elements once each transition is ready. */
async function watchTransitions(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { seen: Seen[] };
    w.seen = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = ((arg: Parameters<typeof start>[0]) => {
      const t = start(arg);
      void t.ready.then(() => {
        for (const a of document.getAnimations()) {
          const effect = a.effect as KeyframeEffect | null;
          if (!effect?.pseudoElement?.startsWith("::view-transition")) continue;
          const timing = effect.getTiming();
          w.seen.push({
            name: a instanceof CSSAnimation ? a.animationName : "",
            pseudo: effect.pseudoElement,
            duration: Number(timing.duration),
            delay: Number(timing.delay),
          });
        }
      });
      return t;
    }) as typeof document.startViewTransition;
  });
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: Seen[] }).seen);

for (const path of ["/", "/work"]) {
  test(`never shows the removed v1.1 effects on ${path}`, async ({ page }) => {
    await page.goto(path);
    await settled(page);
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(300);
    for (const gone of [".signal-thread", ".signal-hairline", ".decode-overlay", "[data-keys-hint]", "[data-magnetic]"]) {
      await expect(page.locator(gone)).toHaveCount(0);
    }
  });
}

test.describe("full motion, desktop", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "1440-dark", "1440-dark project only"));

  test("fades the old page out, then the new one in, and keeps the nav still", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await watchTransitions(page);
    await page.getByRole("banner").getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect.poll(async () => (await seen(page)).length).toBeGreaterThan(0);
    const all = await seen(page);
    const out = all.find((a) => a.name === "page-out");
    const into = all.find((a) => a.name === "page-in");
    expect(out, JSON.stringify(all)).toMatchObject({ duration: 140, delay: 0 });
    expect(into, JSON.stringify(all)).toMatchObject({ duration: 240, delay: 80 });
    expect(out!.pseudo).toContain("view-transition-old");
    expect(into!.pseudo).toContain("view-transition-new");
    // The scanline sweeps; the nav and footer never animate.
    expect(all.find((a) => a.name === "nav-scan")).toMatchObject({ duration: 320 });
    expect(all.filter((a) => /site-(nav|footer)/.test(a.pseudo))).toEqual([]);
  });

  test("morphs the Full Score title into the case study heading", async ({ page }) => {
    await page.goto("/work");
    await settled(page);
    await watchTransitions(page);
    await page.locator('a[href="/work/full-score"]').first().click();
    await expect(page).toHaveURL(/\/work\/full-score$/);
    await expect
      .poll(async () => (await seen(page)).some((a) => a.pseudo.includes("project-title-full-score")))
      .toBe(true);
  });

  test("nothing on the new page changes after it appears", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    // Start deep in the page: the new page must open at the top, not scroll there.
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: "instant" }));
    await page.getByRole("banner").getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    // Wait for the old page to leave and the transition to finish.
    await page.waitForFunction(
      () => !document.documentElement.matches(":active-view-transition") && document.querySelectorAll(".page-out, [data-vt-old]").length === 0,
    );
    await page.waitForTimeout(100);
    // getByRole skips the previous route, which React's <Activity> keeps hidden.
    const main = page.getByRole("main");
    const first = await main.innerText();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.waitForTimeout(1500);
    expect(await main.innerText()).toBe(first);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("boots the scope in under a second, then drifts and flattens on the way out", async ({ page }) => {
    // Hold the timer that clears data-boot after 1200 ms, so a slow runner
    // still reads the boot animations. CSS animations keep real time.
    await page.clock.install();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-boot", "");
    const boot = await page.evaluate(() =>
      document.getAnimations().flatMap((a) => {
        if (!(a instanceof CSSAnimation) || !a.animationName.startsWith("boot-")) return [];
        const t = a.effect!.getTiming();
        return [Number(t.delay) + Number(t.duration)];
      }),
    );
    expect(boot.length).toBeGreaterThan(0);
    expect(Math.max(...boot.filter((end) => end > 0))).toBeLessThanOrEqual(1000);

    const drift = page.locator(".scope-static .scope-drift");
    await expect(drift).toHaveCSS("animation-name", "scope-drift, scope-flatline");
    expect(await drift.evaluate((el) => getComputedStyle(el).scale)).toMatch(/^(none|1)$/);
    const band = (await page.locator("#top .scope-root").boundingBox())!;
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), band.y + band.height - 2);
    await expect.poll(() => drift.evaluate((el) => getComputedStyle(el).scale)).toMatch(/^1 0\.0[89]/);
  });

  test("a stat entering at the bottom edge only ever counts up", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const stat = page.locator("[data-countup]").first();
    // Park the stat in the bottom 10% of the viewport.
    await stat.evaluate((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - window.innerHeight * 0.92, behavior: "instant" });
    });
    const seen: number[] = [];
    for (let i = 0; i < 14; i++) {
      seen.push(Number((await stat.innerText()).replace(/\D/g, "")));
      await page.waitForTimeout(80);
    }
    expect(seen.at(-1)).toBe(235);
    for (let i = 1; i < seen.length; i++) expect(seen[i], seen.join(" ")).toBeGreaterThanOrEqual(seen[i - 1]);
  });

  test("counts stats up to their real text", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await page.locator("#work").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-countup]").first()).toHaveText("235+");
  });
});

test("runs no effects when motion is reduced", async ({ page }, info) => {
  test.skip(info.project.name !== "reduced-motion", "Reduced-motion project only");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "calm");
  await expect(page.locator("html")).not.toHaveAttribute("data-boot", /.*/);
  await settled(page);
  await expect(page.locator('[data-rule="pending"]')).toHaveCount(0);
  await expect(page.locator("[data-countup]").first()).toHaveText("235+");
});

/** Resolves a color token to its computed rgb() string, for comparing with --glow. */
const tokenColor = (page: Page, token: string) =>
  page.evaluate((token) => {
    const probe = document.createElement("i");
    probe.style.color = `var(${token})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);

test.describe("environment and scroll moments", () => {
  test("shows the channel switch band with its copy", async ({ page }) => {
    await page.goto("/");
    const band = page.locator("#switch");
    await expect(band.getByRole("heading", { level: 2, name: "Switching Channels." })).toBeVisible();
    await expect(band.getByText("CH1 → CH2")).toBeVisible();
    await expect(band.getByText("Off the clock, I beatbox, arrange and mix for Full Score A Cappella.")).toBeVisible();
    // It sits between the Mission Log and Music.
    const order = await page.locator("main > section").evaluateAll((els) => els.map((el) => el.id));
    expect(order.indexOf("switch")).toBe(order.indexOf("log") + 1);
    expect(order[order.indexOf("switch") + 1]).toBe("music");
  });

  test("uses CH2 on /music pages and CH1 elsewhere", async ({ page }) => {
    await page.goto("/music/arrangements");
    const glow = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--glow").trim());
    expect(await glow()).toBe(await tokenColor(page, "--color-ch2"));
    await page.goto("/work");
    expect(await glow()).toBe(await tokenColor(page, "--color-ch1"));
  });

  test("switches the glow from CH1 to CH2 through the band", async ({ page }, info) => {
    test.skip(info.project.name !== "1440-dark", "1440-dark project only");
    await page.goto("/");
    const glow = page.locator(".backdrop-glow");
    const read = () => glow.evaluate((el) => getComputedStyle(el).getPropertyValue("--glow").trim());
    expect(await read()).toBe(await tokenColor(page, "--color-ch1"));
    await page.locator("#music").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect.poll(read).toBe(await tokenColor(page, "--color-ch2"));
    // Selections after the band are amber outright.
    expect(await page.locator("#music").evaluate((el) => getComputedStyle(el).getPropertyValue("--glow").trim())).toBe(
      await tokenColor(page, "--color-ch2"),
    );
  });

  test("raises the spectrum once and fills the case study progress line", async ({ page }, info) => {
    test.skip(info.project.name !== "1440-dark", "1440-dark project only");
    await page.goto("/");
    await settled(page);
    const spectrum = page.locator("[data-spectrum]");
    await expect(spectrum).toHaveAttribute("data-rise", "pending");
    await spectrum.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(spectrum).toHaveAttribute("data-rise", "up");

    await page.goto("/work/full-score");
    const bar = page.locator(".reading-progress");
    const scale = () => bar.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    expect(await scale()).toBeLessThan(0.05);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: "instant" }));
    await expect.poll(scale).toBeGreaterThan(0.3);
    // One line at the viewport top, outside the content flow (not a stray rule mid-page).
    await expect(bar).toHaveCSS("position", "fixed");
    expect((await bar.boundingBox())!.y).toBe(0);
  });

  test("shows every scroll moment's final state when motion is reduced", async ({ page }, info) => {
    test.skip(info.project.name !== "reduced-motion", "Reduced-motion project only");
    await page.goto("/");
    await settled(page);
    await expect(page.locator(".channel-band-label")).toHaveCSS("color", await tokenColor(page, "--color-ch2"));
    await expect(page.locator(".band-square")).toHaveCSS("opacity", "0");
    await expect(page.locator(".band-voice")).toHaveCSS("opacity", "1");
    await expect(page.locator(".backdrop-grid")).toHaveCSS("animation-name", "none");
    for (const rule of await page.locator(".log-rule").all()) {
      expect(await rule.evaluate((el) => getComputedStyle(el, "::before").transform)).toBe("none");
    }
    await expect(page.locator("[data-spectrum]")).not.toHaveAttribute("data-rise", /.*/);
    await page.goto("/work/full-score");
    await expect(page.locator(".reading-progress")).toBeHidden();
    await expect(page.locator(".section-num").last()).toHaveCSS("animation-name", "none");
  });
});
