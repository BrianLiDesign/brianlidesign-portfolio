export const routes = {
  home: "/",
  caseStudies: "/case-studies",
  keres: "/case-studies/keres",
  rebalance: "/case-studies/rebalance",
  spontus: "/case-studies/spontus",
  flipThatDigit: "/case-studies/flip-that-digit",
  operationSurf: "/case-studies/operation-surf",
  vybeTutor: "/case-studies/vybetutor",
  debugLog: "/debug-log",
  writing: "/writing",
  about: "/about",
  resumePdf: "/assets/documents/Brian_Li_Resume.pdf",
  portfolioResume: "/assets/documents/Brian_Li_Portfolio_Resume.pdf",
} as const;

export type RouteKey = keyof typeof routes;

// Keep the reviewed résumé local to the homepage pilot.
export function siteHref(pathname: string, href: string) {
  return pathname === routes.home && href === routes.resumePdf ? routes.portfolioResume : href;
}
