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
  await page.clock.install({ time: frozenStart });
  await page.clock.pauseAt(new Date(frozenStart.getTime() + 1));
  await page.goto(route, { waitUntil: "load" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await settle(page);
}

export async function settle(page: Page) {
  await page.evaluate(async () => {
    for (const img of Array.from(document.images)) img.loading = "eager";
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images).map((img) =>
        img.complete ? img.decode().catch(() => undefined) : new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        }),
      ),
    );
  });
}
