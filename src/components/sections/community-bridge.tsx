import { PortfolioImage } from "@/components/ui/portfolio-image";
import { communityBridge } from "@/content/site";
import { SectionLabel } from "@/components/ui/section-label";
import { SiteLink } from "@/components/ui/site-link";
import { routes } from "@/lib/routes";

export function CommunityBridge() {
  return (
    <section className="folio-frame folio-story" id="about">
      <div>
        <SectionLabel>{communityBridge.label}</SectionLabel>
        <h2>{communityBridge.title}</h2>
        {communityBridge.lines.map((line) => (
          <p className="folio-body" key={line}>{line}</p>
        ))}
        <SiteLink href={routes.about}>More about me →</SiteLink>
      </div>
      <figure>
        <PortfolioImage asset="community" alt="Volunteers helping community members with devices around a table" />
        <figcaption className="section-label">Field notes / Community technology</figcaption>
      </figure>
    </section>
  );
}
