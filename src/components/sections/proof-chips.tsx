import { PortfolioImage } from "@/components/ui/portfolio-image";
import { ArrowRight } from "lucide-react";
import { ProjectRow } from "@/components/ui/project-row";
import { SiteLink } from "@/components/ui/site-link";
import { proofChips } from "@/content/site";
import { routes } from "@/lib/routes";

function RingSketch() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 150" className="folio-sketch">
      <g transform="translate(100 75)" stroke="currentColor" fill="none">
        <circle r="65" strokeDasharray="2 5" opacity=".45" />
        <circle r="52" />
        <circle r="29" strokeDasharray="3 4" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={`node-${i * 60}`} transform={`rotate(${i * 60})`}>
            <path d="M0 0V-52" strokeDasharray="3 3" />
            <circle cy="-52" r="9" fill="var(--color-paper-strong)" />
            <text y="-52" transform={`rotate(${-i * 60} 0 -52)`} textAnchor="middle"
              dominantBaseline="central" fill="currentColor" stroke="none" fontSize="8">
              0{i + 1}
            </text>
          </g>
        ))}
        <path d="M0 -9L9 0 0 9 -9 0Z" fill="var(--color-orange)" stroke="none" />
      </g>
    </svg>
  );
}

export function ProofChips() {
  return (
    <nav className="folio-index" id="case-studies" aria-labelledby="selected-projects">
      <div className="folio-heading">
        <h2 className="section-label" id="selected-projects">Selected projects</h2>
        <SiteLink href={routes.caseStudies}>
          All case studies <ArrowRight aria-hidden="true" size={16} />
        </SiteLink>
      </div>
      {proofChips.map(({ image, ...chip }, index) => (
        <ProjectRow key={chip.href} {...chip} number={index + 1}>
          {image !== "ring-sketch" ? (
            <PortfolioImage asset={image} alt="" />
          ) : (
            <RingSketch />
          )}
        </ProjectRow>
      ))}
    </nav>
  );
}
