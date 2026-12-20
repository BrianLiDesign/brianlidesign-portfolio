import type { MetadataRoute } from "next";
import { caseStudyRegistry } from "@/content/case-study-registry";
import { routes } from "@/lib/routes";
import { siteMetadata } from "@/lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteMetadata.url}${routes.home}` },
    { url: `${siteMetadata.url}${routes.about}` },
    { url: `${siteMetadata.url}${routes.caseStudies}` },
    ...caseStudyRegistry.map(({ path }) => ({ url: `${siteMetadata.url}${path}` })),
    { url: `${siteMetadata.url}${routes.debugLog}` },
    { url: `${siteMetadata.url}${routes.writing}` },
  ];
}
