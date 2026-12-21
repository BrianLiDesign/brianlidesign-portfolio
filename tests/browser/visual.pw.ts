import { expect, test } from "@playwright/test";
import { openStable, paintImages, settle, viewports } from "./helpers";

// Approved baselines live in tests/browser/__screenshots__/<platform>/.
// Update them only after reviewing a diff: npm run test:visual:update

test.describe("homepage", () => {
  test("laptop first screen and full page", async ({ page }) => {
    await page.setViewportSize(viewports.laptop);
    await openStable(page, "/");
    await expect(page).toHaveScreenshot("home-laptop-first-screen.png");
    await paintImages(page);
    await expect(page).toHaveScreenshot("home-laptop-full.png", { fullPage: true });
  });

  test("mobile first screen and full page", async ({ page }) => {
    await page.setViewportSize(viewports.mobile);
    await openStable(page, "/");
    await expect(page).toHaveScreenshot("home-mobile-first-screen.png");
    await paintImages(page);
    await expect(page).toHaveScreenshot("home-mobile-full.png", { fullPage: true });
  });

  test("short 320 x 568 replay view", async ({ page }) => {
    await page.setViewportSize(viewports.short);
    await openStable(page, "/");
    // Reach the replay the way a visitor does: the hero's "View replay" link.
    await page.locator("#view-keres-replay").click();
    await expect(page.locator("#keres-replay")).toBeInViewport({ ratio: 0.35 });
    await settle(page);
    await expect(page).toHaveScreenshot("home-short-replay.png");
  });

  test("debug note", async ({ page }) => {
    await page.setViewportSize(viewports.laptop);
    await openStable(page, "/");
    await expect(page.locator("#debug-log")).toHaveScreenshot("state-debug-note.png");
  });

  test("mobile menu open", async ({ page }) => {
    await page.setViewportSize(viewports.mobile);
    await openStable(page, "/");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
    await expect(page).toHaveScreenshot("state-menu-open.png");
  });

  test("manual replay with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewports.mobile);
    await openStable(page, "/");
    const replay = page.locator("#keres-replay");
    await replay.getByRole("button", { name: "Show intercept phase" }).click();
    await expect(replay.getByRole("button", { name: "Show intercept phase" })).toHaveAttribute("aria-pressed", "true");
    await expect(replay).toHaveScreenshot("state-manual-replay.png");
  });
});

test("Spontus preview labels fit at narrow widths and across the index breakpoint", async ({ page }) => {
  await page.setViewportSize(viewports.short);
  await openStable(page, "/case-studies");
  const preview = page.getByRole("img", { name: "Marketplace trust pipeline artifact" });
  for (const width of [320, 390, 560, 561, 640]) {
    await page.setViewportSize({ width, height: viewports.short.height });
    for (const name of ["team", "sponsor", "verify", "listing", "review"]) {
      const label = preview.getByText(name, { exact: true });
      const fits = await label.evaluate((cell) => {
        const range = document.createRange();
        range.selectNodeContents(cell);
        const lines = range.getClientRects();
        const bounds = cell.getBoundingClientRect();
        return lines.length === 1 && lines[0].left >= bounds.left && lines[0].right <= bounds.right;
      });
      expect(fits, `${name} should fit on one line at ${width}px`).toBe(true);
    }
  }
});

// Smoke coverage so shared-style cleanup on the homepage cannot silently change other routes.
const otherRoutes = [
  "/about", "/case-studies", "/case-studies/keres", "/case-studies/rebalance", "/case-studies/spontus",
  "/case-studies/flip-that-digit", "/case-studies/operation-surf", "/case-studies/vybetutor",
  "/debug-log", "/writing", "/missing-page",
];

test.describe("other routes", () => {
  for (const route of otherRoutes) {
    const name = route.replaceAll("/", "-").replace(/^-/, "");
    test(`${route} laptop`, async ({ page }) => {
      // Large galleries need time for two consecutive full-page paints on Windows.
      test.setTimeout(60_000);
      await page.setViewportSize(viewports.laptop);
      await openStable(page, route);
      await paintImages(page);
      await expect(page).toHaveScreenshot(`route-${name}-laptop-full.png`, { fullPage: true, timeout: 30_000 });
    });
    test(`${route} mobile`, async ({ page }) => {
      await page.setViewportSize(viewports.mobile);
      await openStable(page, route);
      await expect(page).toHaveScreenshot(`route-${name}-mobile-first-screen.png`);
    });
  }
});
