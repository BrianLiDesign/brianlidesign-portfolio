import { createPageMetadata, siteMetadata } from "../lib/metadata";
import { routes } from "../lib/routes";
import { type CaseStudy, caseStudies } from "./case-studies";

type SocialImage = { src?: string; alt: string };

function sharedStudy(study: CaseStudy, image: SocialImage | null = study.heroMedia) {
  return {
    kind: "shared" as const,
    study,
    slug: study.slug,
    path: study.href,
    metadata: {
      title: study.metadataTitle,
      description: study.metadataDescription,
      image: image?.src,
      imageAlt: image?.alt,
    },
  };
}

// The order matches the published sitemap.
export const caseStudyRegistry = [
  {
    kind: "keres",
    slug: "keres",
    path: routes.keres,
    metadata: {
      title: "KERES Multi-Drone Simulation — Case Study",
      description:
        "Brian Li's KERES case study: Python swarm coordination, PX4 SITL control, Isaac Sim integration, reproducible experiments, replay, and verification.",
      image: siteMetadata.ogImage,
      imageAlt: "KERES multi-drone simulation and experiment replay interface",
    },
  },
  sharedStudy(caseStudies.rebalance),
  sharedStudy(caseStudies.spontus, null),
  sharedStudy(caseStudies["flip-that-digit"]),
  sharedStudy(caseStudies["operation-surf"]),
  sharedStudy(caseStudies.vybetutor, {
    src: "/assets/images/case-studies/vybetutor/extension-sidebar-correct.png",
    alt: "Vybe Tutor extension showing learning feedback in VS Code",
  }),
] as const;

export function findCaseStudyPage(slug: string) {
  return caseStudyRegistry.find((entry) => entry.slug === slug);
}

export function createCaseStudyMetadata(entry: (typeof caseStudyRegistry)[number]) {
  return createPageMetadata({ ...entry.metadata, path: entry.path });
}
