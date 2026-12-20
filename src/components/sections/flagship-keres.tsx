import { ButtonLink } from "@/components/ui/button";
import { KeresReplay } from "@/components/keres/keres-replay";
import { SectionLabel } from "@/components/ui/section-label";
import { routes } from "@/lib/routes";
import { keresProject } from "@/content/keres";

export function FlagshipKeres() {
  return (
    <section className="flagship-section flagship-section--keres" id="keres">
      <div className="flagship-section__copy">
        <SectionLabel>Flagship case study · Simulation prototype</SectionLabel>
        <h2>KERES / What makes two simulation runs comparable?</h2>
        <div className="flagship-keres-brief" aria-label="KERES project summary" role="group">
          <dl>
            <div>
              <dt>Problem</dt>
              <dd>Watching a swarm move tells you little about which strategy worked better.</dd>
            </div>
            <div>
              <dt>My role</dt>
              <dd>As a systems engineering intern, I helped integrate PX4 control and compare strategies using matched random seeds and recorded events.</dd>
            </div>
            <div>
              <dt>Boundary</dt>
              <dd>Simulation prototype only. No physical drone deployment.</dd>
            </div>
          </dl>
          <div className="flagship-keres-brief__proof">
            <span>7 coordination strategies · 6 formation families</span>
            <span>{keresProject.verification[0]}</span>
          </div>
        </div>
        <ButtonLink href={routes.keres} variant="primary">
          Read the KERES case study
        </ButtonLink>
      </div>
      <KeresReplay variant="flagship" />
    </section>
  );
}
