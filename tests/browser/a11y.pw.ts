import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { viewports } from "./helpers";

// Automated accessibility regression checks for the rendered homepage.
// Covers WCAG 2.2 A/AA rules axe can detect plus scripted interactions.
// It does not replace manual review: see docs/browser-tests.md.

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function open(page: Page, route = "/") {
  await page.route("**/_vercel/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await page.goto(route, { waitUntil: "load" });
  await settleMotion(page);
}

// Load-in fades briefly blend text colors; measuring mid-fade reports false contrast failures.
async function settleMotion(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Number.POSITIVE_INFINITY),
  );
}

async function expectNoViolations(page: Page, label: string, include?: string) {
  let builder = new AxeBuilder({ page }).withTags(wcagTags);
  if (include) builder = builder.include(include);
  const { violations } = await builder.analyze();
  const report = violations.map((v) =>
    [`[${v.impact}] ${v.id}: ${v.help}`, `  ${v.helpUrl}`,
      ...v.nodes.slice(0, 5).map((n) => `  - ${n.target.join(" ")}: ${n.failureSummary?.split("\n").slice(1).join("; ")}`)].join("\n"),
  ).join("\n");
  expect(report, `${label}: axe found ${violations.length} rule violation(s)`).toBe("");
}

test("desktop homepage has no detectable WCAG A/AA violations", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page);
  await expectNoViolations(page, "desktop 1280");
});

test("narrow mobile homepage has no detectable violations", async ({ page }) => {
  await page.setViewportSize(viewports.short);
  await open(page);
  await expectNoViolations(page, "mobile 320");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "page should not scroll horizontally at 320px").toBeLessThanOrEqual(0);
});

test("expanded navigation: labels, Escape, focus return and trap", async ({ page }) => {
  await page.setViewportSize(viewports.mobile);
  await open(page);
  const toggle = page.getByRole("button", { name: "Open navigation menu" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  const panel = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(panel).toBeVisible();
  await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");
  await settleMotion(page);
  await expectNoViolations(page, "menu open", "#mobile-navigation-panel");

  // Tab cycles inside the open menu.
  const stops = await panel.locator("a[href]").count();
  for (let i = 0; i <= stops; i += 1) await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Close navigation menu" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeFocused();
});

test("skip link is first and moves focus to main content", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("keyboard focus is visible on project rows and actions", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page);
  const targets = [page.locator(".folio-row").first(), page.locator("#view-keres-replay"), page.locator(".debug-card__link")];
  for (const target of targets) {
    await target.focus();
    const ring = await target.evaluate((el) => {
      const s = getComputedStyle(el);
      return { outline: s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow !== "none" };
    });
    expect(ring.outline || ring.shadow, `focus indicator on ${await target.evaluate((el) => el.className || el.id)}`).toBe(true);
  }
});

test("interactive targets in the main content are at least 24 x 24 px", async ({ page }) => {
  for (const size of [viewports.laptop, viewports.short]) {
    await page.setViewportSize(size);
    await open(page);
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("main a[href], main button, footer a[href], header a[href], header button"))
        .filter((el) => el.offsetParent !== null && getComputedStyle(el).display !== "inline")
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 24 || r.height < 24))
        .map(({ el, r }) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40)}" ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small, `targets under 24px at ${size.width}px`).toEqual([]);
  }
});

test("reduced motion: replay is manual, phases select, Reset announces", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(viewports.mobile);
  await open(page);
  await page.locator("#view-keres-replay").click();
  const replay = page.locator("#keres-replay");
  await expect(replay).toBeInViewport();
  await expect(replay.getByRole("button", { name: "Pause simulation trace" })).toBeDisabled();

  const intercept = replay.getByRole("button", { name: "Show intercept phase" });
  await intercept.focus();
  await page.keyboard.press("Enter");
  await expect(intercept).toHaveAttribute("aria-pressed", "true");

  const status = replay.locator("[aria-live]");
  await expect(status).toHaveAttribute("aria-live", "polite");
  await replay.getByRole("button", { name: "Reset simulation trace" }).click();
  await expect(replay.getByRole("button", { name: "Show formation phase" })).toHaveAttribute("aria-pressed", "true");
  await expect(status).toContainText(/formation/i);
  await expectNoViolations(page, "reduced-motion replay", "#keres-replay");
});

test("motion on: View replay runs the sequence to completion", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page);
  await page.locator("#view-keres-replay").click();
  const replay = page.locator("#keres-replay");
  await expect(replay.getByRole("button", { name: "Show event record phase" })).toHaveAttribute("aria-pressed", "true", { timeout: 10_000 });
  await expect(replay.getByRole("button", { name: "Pause simulation trace" })).toBeEnabled();
});
