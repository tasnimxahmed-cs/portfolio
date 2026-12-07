import { defineConfig, devices } from "@playwright/test";

// Smoke tests against the production build (`pnpm build` first).
const PORT = Number(process.env.E2E_PORT ?? 3110);
const widths = [
  { name: "375", viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
  { name: "768", viewport: { width: 768, height: 1024 } },
  { name: "1440", viewport: { width: 1440, height: 900 } },
];

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    ...widths.map((w) => ({
      name: `${w.name}-dark`,
      use: { ...devices["Desktop Chrome"], ...w, colorScheme: "dark" as const },
    })),
    ...widths.map((w) => ({
      name: `${w.name}-light`,
      use: { ...devices["Desktop Chrome"], ...w, colorScheme: "light" as const },
    })),
    {
      name: "reduced-motion",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" as const },
    },
  ],
  webServer: {
    command: `pnpm start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    // The contact form skips sending mail in tests (refused in production).
    env: { CONTACT_TRANSPORT: "log" },
  },
});
