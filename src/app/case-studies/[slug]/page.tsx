import { notFound } from "next/navigation";
import { KeresCaseStudy } from "@/components/keres/keres-case-study";
import { CaseStudyDetail } from "@/components/sections/case-study-detail";
import { caseStudyRegistry, createCaseStudyMetadata, findCaseStudyPage } from "@/content/case-study-registry";

type CaseStudyPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudyRegistry.map(({ slug }) => ({ slug }));
}

async function getPage(params: CaseStudyPageProps["params"]) {
  const { slug } = await params;
  const page = findCaseStudyPage(slug);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }: CaseStudyPageProps) {
  return createCaseStudyMetadata(await getPage(params));
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const page = await getPage(params);
  return page.kind === "keres" ? <KeresCaseStudy /> : <CaseStudyDetail study={page.study} />;
}
