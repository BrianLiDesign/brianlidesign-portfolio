import { PortfolioImage } from "@/components/ui/portfolio-image";
import { hero } from "@/content/site";
import { routes } from "@/lib/routes";
import { TrackedButtonLink } from "@/components/analytics/tracked-button-link";
import { ProofChips } from "./proof-chips";

export function HeroSection() {
  return (
    <section className="folio-frame folio-intro">
      <div className="folio-profile">
        <div className="folio-identity">
          <PortfolioImage asset="portrait" alt="Brian Li" />
          <p className="section-label">{hero.meta}<span>{hero.school}</span></p>
        </div>
        <h1>{hero.title}</h1>
        <p className="folio-body">{hero.focus}</p>
        <div className="folio-actions">
          <a className="button button--primary" href="#keres-replay" id="view-keres-replay">
            View replay ↓
          </a>
          <TrackedButtonLink href={routes.portfolioResume} location="hero" variant="quiet">
            Download resume
          </TrackedButtonLink>
        </div>
      </div>
      <ProofChips />
    </section>
  );
}
