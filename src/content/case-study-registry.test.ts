import { describe, expect, it } from "vitest";
import { siteMetadata } from "../lib/metadata";
import { caseStudyRegistry, createCaseStudyMetadata, findCaseStudyPage } from "./case-study-registry";
import { projects } from "./projects";

describe("case-study registry", () => {
  it("lists each published project detail URL once", () => {
    const paths = caseStudyRegistry.map(({ path }) => path);
    expect(new Set(paths).size).toBe(paths.length);
    expect([...paths].sort()).toEqual(projects.map(({ href }) => href).sort());

    for (const entry of caseStudyRegistry) {
      expect(entry.path).toBe(`/case-studies/${entry.slug}`);
      expect(findCaseStudyPage(entry.slug)).toBe(entry);
    }
    expect(findCaseStudyPage("unknown-study")).toBeUndefined();
  });

  it("keeps canonical URLs and page-specific social previews", () => {
    const previews = Object.fromEntries(
      caseStudyRegistry.map((entry) => {
        const metadata = createCaseStudyMetadata(entry);
        expect(metadata.alternates?.canonical).toBe(entry.path);
        expect(metadata.openGraph?.url).toBe(`${siteMetadata.url}${entry.path}`);
        if (entry.kind === "shared" && !["spontus", "vybetutor"].includes(entry.slug)) {
          expect(metadata.openGraph?.images).toEqual([{ url: entry.study.heroMedia.src, alt: entry.study.heroMedia.alt }]);
        }
        return [entry.slug, metadata];
      }),
    );
    expect(previews.keres.openGraph?.images).toEqual([
      { url: siteMetadata.ogImage, alt: "KERES multi-drone simulation and experiment replay interface" },
    ]);
    expect(previews.spontus.openGraph?.images).toEqual([]);
    expect(previews.spontus.twitter).toMatchObject({ card: "summary", images: [] });
    expect(previews.vybetutor.openGraph?.images).toEqual([
      {
        url: "/assets/images/case-studies/vybetutor/extension-sidebar-correct.png",
        alt: "Vybe Tutor extension showing learning feedback in VS Code",
      },
    ]);
  });
});
