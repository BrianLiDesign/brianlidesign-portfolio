import { defineConfig, devices } from "@playwright/test";

// Browser checks for the static export. Run `npm run build` first.
// Visual baselines are stored per operating system because font rendering differs.
const port = Number(process.env.PW_PORT ?? 4321);

export default defineConfig({
  testDir: "tests/browser",
  testMatch: "**/*.pw.ts",
  outputDir: "test-results",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{arg}{ext}",
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
      threshold: 0.02,
      maxDiffPixelRatio: 0.00002,
    },
  },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // Uses the installed Google Chrome instead of a downloaded browser build.
    channel: process.env.PW_CHANNEL ?? "chrome",
    deviceScaleFactor: 1,
    colorScheme: "light",
    locale: "en-US",
    timezoneId: "America/Los_Angeles",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "visual", testMatch: "visual.pw.ts", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL ?? "chrome" } },
    { name: "a11y", testMatch: "a11y.pw.ts", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL ?? "chrome" } },
  ],
  webServer: {
    command: `node scripts/serve-out.mjs ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
