import type { Page } from "@playwright/test";

export const viewports = {
  laptop: { width: 1280, height: 720 },
  mobile: { width: 390, height: 844 },
  short: { width: 320, height: 568 },
} as const;

const frozenStart = new Date("2026-01-01T12:00:00-08:00");

/**
 * Opens a route in a repeatable state: frozen timers (the KERES replay and hero
 * animations cannot advance), stubbed Vercel scripts (the static server has none),
 * eager images, loaded fonts, and no smooth scrolling.
 */
export async function openStable(page: Page, route: string) {
  await page.route("**/_vercel/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  // Freeze before load so interval-driven demos (seven-segment counter, replay)
  // never tick, regardless of how fast the page hydrates.
  // The installed clock runs until pauseAt reaches the browser.
  await page.clock.install({ time: new Date(frozenStart.getTime() - 60_000) });
  await page.clock.pauseAt(frozenStart);
  await page.goto(route, { waitUntil: "load" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await settle(page);
}

export async function settle(page: Page) {
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    for (const img of images) {
      img.loading = "eager";
      // Full-page captures also paint galleries outside the viewport.
      img.decoding = "sync";
    }
    await document.fonts.ready;
    await Promise.all(
      images.map(async (img) => {
        try {
          await img.decode();
        } catch {
          throw new Error(`Could not decode image: ${img.currentSrc || img.src}`);
        }
      }),
    );
  });
}

// Decode alone doesn't guarantee Chrome has painted offscreen photos at their
// final scale. Force a viewport paint before comparing the whole page.
export async function paintImages(page: Page) {
  const start = await page.evaluate(() => window.scrollY);
  const height = await page.evaluate(() => window.innerHeight);
  for (const img of await page.locator("img").all()) {
    const box = await img.boundingBox();
    if (!box || box.y + box.height <= height) continue;
    await img.scrollIntoViewIfNeeded();
    await page.screenshot({ animations: "disabled" });
  }
  await page.evaluate((y) => window.scrollTo(0, y), start);
}
