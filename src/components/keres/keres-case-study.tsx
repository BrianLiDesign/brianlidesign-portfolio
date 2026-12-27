import { Boxes, Database, Network, RadioTower } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { keresProject } from "@/content/keres";
import { routes } from "@/lib/routes";
import { KeresArchitectureExplorer } from "./keres-architecture-explorer";
import { KeresFormationExplorer } from "./keres-formation-explorer";
import { KeresReplay } from "./keres-replay";
import styles from "./keres-case-study.module.css";

const contributionIcons = [Network, RadioTower, Database, Boxes] as const;

export function KeresCaseStudy() {
  return (
    <article className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1>{keresProject.title}</h1>
          <p className={styles.meta}>
            {keresProject.organization} · {keresProject.role} · {keresProject.period}
          </p>
          <p className={styles.thesis}>{keresProject.thesis}</p>
          <div className={styles.actions} aria-label="KERES case-study actions" role="group">
            <a href="#architecture" className="button button--primary">
              Explore the system
            </a>
            <ButtonLink href={routes.resumePdf} variant="quiet">
              Download resume
            </ButtonLink>
          </div>
          <dl className={styles.summary}>
            {keresProject.summary.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <KeresReplay />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.label}>Scope and boundary</p>
            <h2>A research platform, not a deployed system.</h2>
          </div>
          <p className={styles.sectionIntro}>
            The public case study separates implemented software from long-term concepts and unvalidated runtime paths.
          </p>
        </div>
        <div className={styles.scope}>
          <section>
            <h3>What the prototype investigated</h3>
            <ul>
              {keresProject.scope.inScope.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
          <section>
            <h3>What this page does not claim</h3>
            <ul>
              {keresProject.scope.outOfScope.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.label}>What I worked on</p>
        <h2>I worked across the system boundaries.</h2>
        <div className={styles.contributions}>
          {keresProject.contributions.map((contribution, index) => {
            const Icon = contributionIcons[index];
            return (
              <article key={contribution.title}>
                <Icon aria-hidden="true" />
                <h3>{contribution.title}</h3>
                <p>{contribution.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.label}>System architecture</p>
            <h2 id="architecture" tabIndex={-1}>
              Simulation, coordination, control, and evidence stay connected.
            </h2>
          </div>
          <p className={styles.sectionIntro}>
            Select a stage to see its responsibility. Teal marks the software path Brian helped build, integrate, or harden.
          </p>
        </div>
        <KeresArchitectureExplorer />
      </section>

      <section className={styles.section}>
        <p className={styles.label}>Engineering scale</p>
        <div className={styles.metrics} role="list">
          {keresProject.metrics.map((metric) => (
            <div key={metric.label} role="listitem">
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
        <p className={styles.note}>
          The 126 figure describes implemented coordination × formation × threat-profile configuration space before seeds, swarm sizes, or flight backends. It is not a claim that every combination was validated in the full Isaac, Pegasus, and PX4 runtime.
        </p>
      </section>

      <section className={`${styles.section} ${styles.experiment}`}>
        <div>
          <p className={styles.label}>Formation explorer</p>
          <h2>Compare the geometry without turning it into spectacle.</h2>
          <p>
            Formation families were interchangeable experiment inputs. The useful question was how geometry changed coordination behavior under controlled scenarios.
          </p>
        </div>
        <KeresFormationExplorer />
      </section>

      <section className={styles.section}>
        <p className={styles.label}>Technical deep dives</p>
        <div className={styles.deepDives}>
          {keresProject.deepDives.map((deepDive) => (
            <article key={deepDive.index}>
              <span>{deepDive.index}</span>
              <h2>{deepDive.title}</h2>
              <p>{deepDive.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.verification}`}>
        <div>
          <p className={styles.label}>Verification approach</p>
          <h2>Most logic stayed testable without the GPU simulator.</h2>
        </div>
        <ol>
          {keresProject.verification.map((item, index) => (
            <li key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {item}
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.section} ${styles.result}`}>
        <p className={styles.label}>Result</p>
        <h2>From concept to measurable experiments.</h2>
        <p>
          KERES finished the internship as a simulation prototype with a broader software foundation than the initial concept. It could compare several coordination strategies and formations, execute high-level commands through PX4-backed simulated vehicles, record structured experiment evidence, and replay mission behavior for analysis.
        </p>
        <p>
          My work focused on the software layers that made those experiments configurable, testable, and reproducible. The project is the clearest example in my portfolio of working across simulation, controls, multi-agent logic, observability, and verification.
        </p>
      </section>
    </article>
  );
}
