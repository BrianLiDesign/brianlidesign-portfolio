import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { viewports } from "./helpers";

// Automated accessibility regression checks for the rendered homepage.
// Covers WCAG 2.2 A/AA rules axe can detect plus scripted interactions.
// It does not replace manual review: see docs/browser-tests.md.

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function tabTo(target: Locator) {
  const page = target.page();
  // Bound the search so a missing tab stop or focus trap produces an actionable failure.
  const limit = await page.locator("a[href], button, input, select, textarea, [tabindex]").count();
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  await expect(target).toBeFocused();
}

async function open(page: Page, route = "/") {
  await page.route("**/_vercel/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const response = await page.goto(route, { waitUntil: "load" });
  await settleMotion(page);
  return response;
}

// Load-in fades briefly blend text colors; measuring mid-fade reports false contrast failures.
async function settleMotion(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Number.POSITIVE_INFINITY),
  );
}

async function expectNoViolations(page: Page, label: string, include?: string, verifiedLabelLinks?: Locator) {
  let builder = new AxeBuilder({ page }).withTags(wcagTags);
  if (include) builder = builder.include(include);
  const { violations } = await builder.analyze();
  const issues = [];
  for (const violation of violations) {
    const nodes = [];
    for (const node of violation.nodes) {
      const [target] = node.target;
      if (verifiedLabelLinks && violation.id === "label-content-name-mismatch" &&
        node.target.length === 1 && typeof target === "string" &&
        await verifiedLabelLinks.and(page.locator(target)).count() === 1) continue;
      nodes.push(node);
    }
    if (nodes.length) issues.push({ ...violation, nodes });
  }
  const report = issues.map((v) =>
    [`[${v.impact}] ${v.id}: ${v.help}`, `  ${v.helpUrl}`,
      ...v.nodes.slice(0, 5).map((n) => `  - ${n.target.join(" ")}: ${n.failureSummary?.split("\n").slice(1).join("; ")}`)].join("\n"),
  ).join("\n");
  expect(report, `${label}: axe found ${issues.length} rule violation(s)`).toBe("");
}

const brandLinks = [
  { pageName: "interior", route: "/about", status: 200, name: "BL Brian Li / Systems Lab home" },
  { pageName: "404", route: "/missing-page", status: 404, name: "BL Brian Li · Systems Lab home" },
];

for (const { pageName, route, status, name } of brandLinks) {
  for (const viewport of [viewports.laptop, viewports.mobile]) {
    test(`${pageName} header home link includes the BL mark at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const response = await open(page, route);
      expect(response?.status()).toBe(status);

      const header = page.locator("header");
      const mark = page.getByText("BL", { exact: true });
      const homeLink = header.getByRole("link").filter({ has: mark });
      await expect(homeLink.getByText("BL", { exact: true })).toBeVisible();
      await expect(homeLink).toHaveAccessibleName(name);
      await tabTo(homeLink);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL("/");
    });
  }
}

for (const viewport of [viewports.laptop, viewports.mobile]) {
  test(`404 diagnostic retains keyboard focus at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const response = await open(page, "/missing-page");
    expect(response?.status()).toBe(404);

    const diagnostic = page.getByRole("main").getByRole("button");
    const attempt = page.locator(".route-inspector__attempt strong");
    await tabTo(diagnostic);
    await expect(diagnostic).toHaveAccessibleName("Run diagnostic");
    await expect(attempt).toHaveText("00");

    const start = new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 60_000));
    await page.keyboard.press("Enter");
    await expect(diagnostic).toHaveAccessibleName("Scanning route…");
    await expect(diagnostic).toBeFocused();
    await expect(diagnostic).toBeDisabled();

    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    await expect(diagnostic).toBeFocused();
    await page.clock.runFor(560);
    await expect(diagnostic).toHaveAccessibleName("Run diagnostic");
    await expect(diagnostic).toBeFocused();
    await expect(diagnostic).toBeEnabled();
    await expect(attempt).toHaveText("01");

    await page.keyboard.press("Space");
    await expect(diagnostic).toHaveAccessibleName("Scanning route…");
    await page.keyboard.press("Tab");
    const nextLink = page.getByRole("link", { name: "Verified destination /", exact: true });
    await expect(nextLink).toBeFocused();
    await page.clock.runFor(560);
    await expect(attempt).toHaveText("02");
    await expect(nextLink).toBeFocused();
  });

  test(`404 controls show keyboard focus in forced colors at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ forcedColors: "active" });
    const response = await open(page, "/missing-page");
    expect(response?.status()).toBe(404);

    const controls = [
      page.getByRole("link", { name: "BL Brian Li · Systems Lab home", exact: true }),
      page.getByRole("link", { name: "Return to portfolio", exact: true }),
      page.getByRole("button", { name: "Run diagnostic", exact: true }),
      page.getByRole("link", { name: "Verified destination /", exact: true }),
    ];
    await tabTo(controls[0]);
    for (const [index, control] of controls.entries()) {
      if (index > 0) await page.keyboard.press("Tab");
      await expect(control).toBeFocused();
      await expect(control).toHaveCSS("outline-style", "solid");
      await expect(control).toHaveCSS("outline-width", "2px");
    }
  });
}

test("desktop homepage has no detectable WCAG A/AA violations", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page);
  await expectNoViolations(page, "desktop 1280");
});

test("the Writing link jumps to and opens the ReBalance decision record", async ({ page }) => {
  await page.setViewportSize(viewports.mobile);
  await open(page, "/writing");
  const link = page.getByRole("link", { name: "Read the ReBalance debugging note" });
  await tabTo(link);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/debug-log#rebalance-calibration-failure$/);
  const entry = page.locator("#rebalance-calibration-failure");
  const summary = entry.locator("summary");
  await expect(entry).toHaveJSProperty("open", true);
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport({ ratio: 1 });
  await expect(entry.getByText("Calibrate the baseline first", { exact: false })).toBeVisible();

  await page.keyboard.press("Space");
  await expect(entry).toHaveJSProperty("open", false);
});

test("case-study header and footer have readable text and spacious sitemap links", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page, "/case-studies");
  await expect(page.getByRole("navigation", { name: "Primary navigation" }).locator('[aria-current="page"]')).toBeVisible();
  const sitemap = page.getByRole("navigation", { name: "Footer sitemap" });
  const links = sitemap.getByRole("link");
  await expect(links).toHaveCount(7);

  for (const viewport of [viewports.laptop, viewports.mobile, viewports.short]) {
    await page.setViewportSize(viewport);
    const sizes = await links.evaluateAll((elements) =>
      elements.map((el) => {
        const { width, height } = el.getBoundingClientRect();
        return { label: el.textContent, width, height };
      }),
    );
    for (const { label, width, height } of sizes) {
      expect(Math.min(width, height), `footer link "${label}" at ${viewport.width}px`).toBeGreaterThanOrEqual(44);
    }
    const { violations } = await new AxeBuilder({ page })
      .include(".site-footer__sitemap")
      .include(".site-footer__meta")
      .include('.site-header__link[aria-current="page"]')
      .withRules(["color-contrast", "target-size"])
      .analyze();
    expect(violations, `shared header and footer at ${viewport.width}px`).toEqual([]);
  }

  const link = sitemap.getByRole("link", { name: "Case Studies" });
  await tabTo(link);
  await expect(link).toHaveCSS("outline-style", "solid");
});

test("case-study index filters keep their project links and keyboard focus", async ({ page }) => {
  await page.setViewportSize(viewports.short);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/case-studies");
  const filters = page.getByRole("group", { name: "Filter case studies" });
  const main = page.getByRole("main");
  const headings = page.getByRole("heading", { level: 2 });
  const cardLinks = main.getByRole("link").filter({ has: headings });
  const expected = {
    All: ["KERES", "ReBalance", "Spontus", "Flip That Digit", "Operation Surf", "Vybe Tutor"],
    Systems: ["KERES"],
    Hardware: ["ReBalance"],
    Embedded: ["KERES", "ReBalance", "Flip That Digit"],
    Backend: ["Spontus", "Operation Surf", "Vybe Tutor"],
    Product: ["Spontus"],
    Community: ["Operation Surf"],
  };

  async function expectCards(titles: readonly string[]) {
    await expect(cardLinks).toHaveCount(titles.length);
    for (const [index, title] of titles.entries()) {
      const card = cardLinks.nth(index);
      await expect(card.getByRole("heading", { level: 2 })).toHaveText(title);
      await expect(card.getByText("View case study", { exact: true })).toBeVisible();
      await expect(card).toHaveAccessibleName(`${title} View case study`);
    }
  }

  await expectCards(expected.All);
  // Axe includes card descriptions and preview text in its label comparison.
  // The rendered title and action are checked directly in expectCards.
  await expectNoViolations(page, "case studies at 320", "#case-studies", cardLinks);
  await tabTo(filters.getByRole("button", { name: "All", exact: true }));
  for (const [filter, titles] of Object.entries(expected).slice(1)) {
    const button = filters.getByRole("button", { name: filter, exact: true });
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(filters.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expectCards(titles);
  }
  await filters.getByRole("button", { name: "All", exact: true }).click();
  await expectCards(expected.All);
  await filters.getByRole("button", { name: "Community", exact: true }).click();
  await main.getByRole("link", { name: "Operation Surf View case study", exact: true }).click();
  await expect(page).toHaveURL(/\/case-studies\/operation-surf$/);
});

for (const viewport of [viewports.laptop, viewports.mobile, viewports.short]) {
  test(`Flip That Digit card scrubs by keyboard at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page, "/case-studies");

    const card = page.getByRole("link", { name: "Flip That Digit View case study", exact: true });
    const preview = card.getByRole("img", { name: "FPGA state machine artifact", exact: true });
    const display = preview.locator(".flip-artifact__display");
    const hint = preview.getByText("Use Left or Right Arrow to scrub. Enter opens the case study.", { exact: true });
    const status = page.getByRole("main").getByRole("status");
    await tabTo(card);

    await expect(hint).toBeVisible();
    await expect(hint).toBeInViewport({ ratio: 1 });
    await expect(display).toBeInViewport({ ratio: 1 });

    const steps = [
      ["ArrowRight", "wait", 0],
      ["ArrowRight", "press", 1],
      ["ArrowRight", "release", 2],
      ["ArrowRight", "update", 3],
      ["ArrowRight", "wait", 0],
      ["ArrowLeft", "update", 3],
    ] as const;
    for (const [key, state, digit] of steps) {
      await page.keyboard.press(key);
      await expect(card).toBeFocused();
      await expect(preview.locator(".flip-artifact__state.is-active")).toContainText(state);
      await expect(display).toHaveAttribute("aria-label", `Seven-segment display showing ${digit}`);
      await expect(status).toHaveText(`${state}, digit ${digit}.`);
    }
    await expect(card).toHaveAccessibleDescription("Use Left or Right Arrow to scrub. Enter opens the case study.");
    await expect(page).toHaveURL("/case-studies");

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Operation Surf View case study", exact: true })).toBeFocused();
    await expect(preview.locator(".flip-artifact__mode")).toHaveText("cycle");
    await page.keyboard.press("Shift+Tab");
    await expect(card).toBeFocused();
    await expect(hint).toBeInViewport({ ratio: 1 });
    await expect(display).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/case-studies/flip-that-digit");
  });
}

for (const viewport of [viewports.laptop, viewports.mobile]) {
  test(`Tab and Shift+Tab bring focus below the sticky header at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page, "/case-studies");

    const desktop = viewport === viewports.laptop;
    const filters = page.getByRole("group", { name: "Filter case studies" });
    const target = desktop
      ? page.getByRole("link", { name: "Operation Surf backend/API evidence", exact: true })
      : filters.getByRole("button", { name: "Community", exact: true });
    const previous = desktop
      ? page.getByRole("link", { name: "Spontus full-stack marketplace trust system", exact: true })
      : filters.getByRole("button", { name: "Product", exact: true });
    const next = page.getByRole("link", {
      name: desktop ? "KERES View case study" : "KERES simulation, control, and verification",
      exact: true,
    });

    for (const [neighbor, key] of [[previous, "Tab"], [next, "Shift+Tab"]] as const) {
      await neighbor.evaluate((el) => el.focus({ preventScroll: true }));
      await target.evaluate((el) => window.scrollTo({
        top: window.scrollY + el.getBoundingClientRect().top - 8,
        behavior: "instant",
      }));
      const header = page.getByRole("banner");
      const headerBox = await header.boundingBox();
      if (!headerBox) throw new Error("The sticky header has no layout box.");

      await page.keyboard.press(key);
      await expect(target).toBeFocused();
      await expect.poll(async () => (await target.boundingBox())?.y).toBeGreaterThanOrEqual(
        headerBox.y + headerBox.height + 7,
      );
      await expect(target).toBeInViewport({ ratio: 1 });
    }
  });
}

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
  await tabTo(toggle);
  await page.keyboard.press("Enter");
  const panel = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(panel).toBeVisible();
  await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");
  await settleMotion(page);
  await expectNoViolations(page, "menu open", "#mobile-navigation-panel");

  const close = page.getByRole("button", { name: "Close navigation menu" });
  const links = await panel.getByRole("link").all();
  expect(links.length).toBeGreaterThan(0);
  for (const key of ["Tab", "Shift+Tab"]) {
    const order = key === "Tab" ? links : [...links].reverse();
    for (const stop of [...order, close]) {
      await page.keyboard.press(key);
      await expect(stop).toBeFocused();
    }
  }

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeFocused();
});

for (const { from, label, destination } of [
  { from: "/case-studies/keres", label: "Case Studies project evidence", destination: "/case-studies" },
  { from: "/", label: "About background and values", destination: "/about" },
  { from: "/", label: "Debug Log engineering decisions", destination: "/debug-log" },
]) {
  test(`mobile menu moves keyboard focus to the heading on ${destination}`, async ({ page }) => {
    await page.setViewportSize(viewports.mobile);
    await open(page, from);

    const toggle = page.getByRole("button", { name: "Open navigation menu" });
    await tabTo(toggle);
    await page.keyboard.press("Enter");
    const panel = page.getByRole("navigation", { name: "Mobile navigation" });
    await tabTo(panel.getByRole("link", { name: label, exact: true }));
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(destination);
    await expect(panel).toBeHidden();
    const heading = page.getByRole("main").getByRole("heading", { level: 1 });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport({ ratio: 1 });
  });
}

test("selecting the current page in the mobile menu returns focus to its toggle", async ({ page }) => {
  await page.setViewportSize(viewports.mobile);
  await open(page, "/case-studies");
  const toggle = page.getByRole("button", { name: "Open navigation menu" });
  await tabTo(toggle);
  await page.keyboard.press("Enter");
  const panel = page.getByRole("navigation", { name: "Mobile navigation" });
  const current = panel.getByRole("link", { name: "Case Studies project evidence", exact: true });
  await tabTo(current);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/case-studies");
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "All", exact: true })).toBeFocused();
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

test("short mobile viewport offers projects, email, and the portfolio resume", async ({ page }) => {
  await page.setViewportSize(viewports.short);
  await open(page);
  const email = page.getByRole("banner").getByRole("link", { name: "Email" });
  const resume = page.getByRole("main").getByRole("link", { name: "Download resume" });
  const projects = page.getByRole("main").getByRole("link", { name: "Case studies", exact: true });
  await expect(email).toBeInViewport();
  await expect(email).toHaveAttribute("href", /^mailto:/);
  await expect(resume).toBeInViewport();
  await expect(resume).toHaveAttribute("href", "/assets/documents/Brian_Li_Portfolio_Resume.pdf");
  await expect(projects).toBeInViewport();
  await projects.click();
  await expect(page).toHaveURL(/\/case-studies$/);
  await expect(page.getByRole("heading", { level: 1, name: "Case studies" })).toBeVisible();
});

test("keyboard focus is visible on project rows and actions", async ({ page }) => {
  await page.setViewportSize(viewports.laptop);
  await open(page);
  const rows = await page.locator(".folio-row").all();
  expect(rows.length).toBeGreaterThan(0);
  for (const target of [page.locator("#view-keres-replay"), ...rows, page.locator(".debug-card__link")]) {
    await tabTo(target);
    const ring = await target.evaluate((el) => {
      const s = getComputedStyle(el);
      return { outline: s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow !== "none" };
    });
    expect(ring.outline || ring.shadow, `focus indicator on ${await target.evaluate((el) => el.className || el.id)}`).toBe(true);
  }
});

test("visible homepage links and buttons are at least 24 x 24 px", async ({ page }) => {
  for (const size of [viewports.laptop, viewports.short]) {
    await page.setViewportSize(size);
    await open(page);
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("a[href], button"))
        .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible")
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 24 || r.height < 24))
        .map(({ el, r }) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40)}" ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small, `targets under 24px at ${size.width}px`).toEqual([]);
  }
});

for (const [slug, animatedElements] of [
  ["rebalance", 10],
  ["spontus", 4],
  ["operation-surf", 5],
  ["vybetutor", 5],
] as const) {
  test(`${slug} diagram can be paused and resumed by keyboard`, async ({ page }) => {
    await page.setViewportSize(viewports.mobile);
    await open(page, `/case-studies/${slug}`);
    const control = page.getByRole("button", { name: "Pause animation" });
    const segments = page.locator(".case-study-visual .case-visual span");
    const playStates = () => segments.evaluateAll((elements) =>
      elements.map((el) => getComputedStyle(el))
        .filter((style) => style.animationName !== "none")
        .map((style) => style.animationPlayState),
    );

    await expect.poll(playStates).toEqual(Array(animatedElements).fill("running"));
    await tabTo(control);
    await expect(control).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Space");
    const resume = page.getByRole("button", { name: "Resume animation" });
    await expect(resume).toBeFocused();
    await expect.poll(playStates).toEqual(Array(animatedElements).fill("paused"));
    await page.keyboard.press("Enter");
    await expect(control).toBeFocused();
    await expect.poll(playStates).toEqual(Array(animatedElements).fill("running"));

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(control).toBeHidden();
    await expect.poll(playStates).toEqual([]);
  });
}

test("ReBalance evidence remains reachable with reduced motion at 320px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(viewports.short);
  await open(page, "/case-studies/rebalance");
  const main = page.getByRole("main");
  const signal = main.getByRole("img", { name: "Raw pressure to calibrated cue" });
  const bars = signal.locator(".case-visual__signal span");
  await expect(bars).toHaveCount(10);
  await expect(bars.first()).toHaveCSS("animation-name", "none");
  const excerpt = main.locator("pre").first();
  await tabTo(excerpt);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => excerpt.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  const link = main.locator('a[href="#project-artifacts"]');
  await tabTo(link);
  await expect(link).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#project-artifacts$/);
  const gallery = main.locator("#project-artifacts");
  await expect(gallery.getByRole("img")).toHaveCount(5);
  await expect(gallery).toBeInViewport();
  await expectNoViolations(page, "ReBalance evidence at 320px", "main");
});

test("Spontus trust evidence fits and remains keyboard reachable at 320px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(viewports.short);
  await open(page, "/case-studies/spontus");
  const main = page.getByRole("main");
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )).toBe(0);
  const matrix = main.getByRole("table", { name: "Business risks mapped to technical controls" });
  await expect(matrix.getByRole("row")).toHaveCount(6);
  expect(await matrix.evaluate((table) =>
    table.getBoundingClientRect().right <= document.documentElement.clientWidth,
  )).toBe(true);

  const pipeline = main.getByRole("img", { name: "Marketplace trust pipeline diagram" });
  const stages = pipeline.locator(".case-visual__trust-steps span");
  await expect(stages).toHaveText(["Verification", "Listing", "Application", "Review"]);
  await expect(stages.first()).toHaveCSS("animation-name", "none");

  const excerpt = main.locator("pre").first();
  await tabTo(excerpt);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => excerpt.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expectNoViolations(page, "Spontus evidence at 320px", "main");
});

test("Flip That Digit display and board evidence remain usable at 320px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(viewports.short);
  await open(page, "/case-studies/flip-that-digit");
  const main = page.getByRole("main");
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )).toBe(0);
  await expect(main.getByRole("list", { name: "Flip That Digit state machine" }).getByRole("listitem")).toHaveCount(6);

  const artifact = main.getByRole("group", { name: "Seven-segment game state artifact" });
  await artifact.scrollIntoViewIfNeeded();
  const bounds = await artifact.boundingBox();
  if (!bounds) throw new Error("The seven-segment display has no layout box.");
  const states = ["wait", "press", "release", "update"];
  for (const [index, state] of states.entries()) {
    await page.mouse.move(bounds.x + bounds.width * (index + 0.5) / states.length, bounds.y + bounds.height / 2);
    await expect(artifact.locator(".is-active")).toHaveText(state);
    await expect(artifact.locator("svg")).toHaveAttribute("aria-label", `Seven-segment display showing ${index}`);
  }
  // Keyboard activation must take effect even while the pointer is over the display.
  const buttons = artifact.getByRole("button");
  await expect(buttons).toHaveText(states);
  const idleBackground = await buttons.first().evaluate((el) => getComputedStyle(el).backgroundColor);
  await tabTo(buttons.first());
  for (const [index, state] of states.entries()) {
    const button = buttons.nth(index);
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS("outline-style", "solid");
    await page.keyboard.press(index % 2 === 0 ? "Enter" : "Space");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(artifact.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(artifact.locator(".is-active")).toHaveText(state);
    await expect(button).not.toHaveCSS("background-color", idleBackground);
    await expect(artifact.locator("svg")).toHaveAttribute("aria-label", `Seven-segment display showing ${index}`);
    await expect(artifact.getByRole("status")).toHaveText(`Display showing ${index}.`);
    if (index < states.length - 1) await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Shift+Tab");
  await expect(buttons.nth(2)).toBeFocused();
  await expect(buttons.last()).toHaveAttribute("aria-pressed", "true");

  await expect(artifact.locator(".seven-seg-active").first()).toHaveCSS("animation-name", "none");
  await expectNoViolations(page, "Flip That Digit evidence at 320px", "main");

  const boardMapping = main.getByRole("link", { name: "Artifact Board mapping" });
  await tabTo(boardMapping);
  await expect(boardMapping).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/basys3-board-mapping\.png$/);
});

for (const viewport of [viewports.laptop, viewports.mobile]) {
  test(`KERES architecture jump moves keyboard focus at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page, "/case-studies/keres");
    const main = page.getByRole("main");
    await tabTo(main.getByRole("link", { name: "Explore the system", exact: true }));
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/#architecture$/);
    const heading = main.getByRole("heading", {
      name: "Simulation, coordination, control, and evidence stay connected.",
    });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Tab");
    const firstStage = main.getByRole("list", { name: "KERES system architecture" }).getByRole("button").first();
    await expect(firstStage).toBeFocused();
    await expect(firstStage).toBeInViewport();
    await page.keyboard.press("Space");
    await expect(firstStage).toHaveAttribute("aria-pressed", "true");
  });
}

test("KERES case-study evidence remains keyboard operable at 320px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(viewports.short);
  await open(page, "/case-studies/keres");
  const main = page.getByRole("main");
  const replay = main.getByRole("region", { name: "Abstract KERES simulation trace" });
  const phases = replay.getByRole("group", { name: "Simulation trace phases" }).getByRole("button");
  const status = replay.locator("[aria-live]");
  await expect(phases).toHaveCount(6);
  await expect(status).toHaveAttribute("aria-live", "polite");
  await expect(status).toHaveText("Current phase: reform.");
  const nextPhase = phases.nth(1);
  await tabTo(nextPhase);
  await page.keyboard.press("Space");
  await expect(nextPhase).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveText("Current phase: track.");
  await replay.getByRole("button", { name: "Replay simulation trace" }).press("Enter");
  await expect(phases.first()).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveText("Current phase: formation.");

  await main.getByRole("link", { name: "Explore the system" }).press("Enter");
  await expect(page).toHaveURL(/#architecture$/);
  await expect(main.locator("h2#architecture")).toBeFocused();
  const architecture = main.getByRole("list", { name: "KERES system architecture" });
  const stages = architecture.getByRole("button");
  await expect(stages).toHaveCount(7);
  await page.keyboard.press("Tab");
  await expect(stages.first()).toBeFocused();
  const stage = stages.nth(1);
  await stage.press("Space");
  await expect(stage).toHaveAttribute("aria-pressed", "true");
  await expect(main.locator(".keres-architecture__detail[aria-live] strong")).toHaveText(
    await stage.locator("strong").innerText(),
  );

  const formations = main.getByRole("group", { name: "Formation family" }).getByRole("button");
  await expect(formations).toHaveCount(6);
  const initialSchematic = await main.getByRole("img", { name: /formation schematic/ }).getAttribute("aria-label");
  await formations.nth(1).press("Enter");
  await expect(formations.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(main.getByRole("img", { name: /formation schematic/ })).not.toHaveAttribute("aria-label", initialSchematic ?? "");
  await expectNoViolations(page, "KERES evidence at 320px", "main");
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
  await tabTo(intercept);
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
  const status = replay.locator("[aria-live]");
  await expect(status).toContainText(/phase 6 of 6 · reform/i);
  await expect(status).toHaveAttribute("aria-live", "polite");
  await expect(replay.getByText("trace held")).toBeVisible();
  await replay.getByRole("button", { name: "Play simulation trace", exact: true }).press("Space");
  await expect(status).toHaveAttribute("aria-live", "off");
  await expect(status).toContainText(/formation/i);
  await expect(status).toContainText(/track/i);
});
