import type { Metadata } from "next";
import { KeresReplay } from "@/components/keres/keres-replay";
import { CommunityBridge } from "@/components/sections/community-bridge";
import { DebugLogTeaser } from "@/components/sections/debug-log-teaser";
import { FlagshipKeres } from "@/components/sections/flagship-keres";
import { ProofChips } from "@/components/sections/proof-chips";
import styles from "@/components/dev/design-reference.module.css";
import { TokenTable } from "@/components/dev/token-table";
import { Button, ButtonLink } from "@/components/ui/button";
import { PortfolioImage } from "@/components/ui/portfolio-image";
import { ProjectRow } from "@/components/ui/project-row";
import { SectionLabel } from "@/components/ui/section-label";
import { SiteLink } from "@/components/ui/site-link";
import { routes } from "@/lib/routes";
import "@/styles/portfolio.css";

// Development-only visual reference for the homepage design system.
// Open with `npm run dev`, then http://localhost:3000/design-reference.
// The file name ends in .dev.tsx, so `next build` never emits this route.

export const metadata: Metadata = {
  title: "Design reference (development only)",
  robots: { index: false, follow: false },
};

const colorTokens = [
  "--color-paper", "--color-paper-strong", "--color-ink", "--color-muted", "--color-line",
  "--color-line-strong", "--color-teal", "--color-teal-dark", "--color-orange",
  "--color-seven-on", "--color-accent", "--color-copy",
] as const;

const typeTokens = ["--font-display", "--font-mono", "--font-sans", "--font-story"] as const;
const scaleTokens = ["--type-title", "--type-heading", "--type-project", "--type-label"] as const;
const spaceTokens = ["--space-unit", "--space-gap", "--space-section", "--space-page", "--max-width"] as const;

export default function DesignReferencePage() {
  return (
    <div className="portfolio">
      <div className={`folio-frame ${styles.page}`}>
        <header className={styles.intro}>
          <SectionLabel>Development only · not in the static export</SectionLabel>
          <h1>Homepage design reference</h1>
          <p className="folio-body">
            Every block below renders the real tokens and components the homepage uses. Values are read
            from the live stylesheet. Use it to review a change before running the visual tests.
          </p>
        </header>

        <section className={styles.section} aria-labelledby="ref-color">
          <h2 id="ref-color">Color</h2>
          <TokenTable kind="color" tokens={colorTokens} />
        </section>

        <section className={styles.section} aria-labelledby="ref-type">
          <h2 id="ref-type">Typography</h2>
          <TokenTable kind="font" tokens={typeTokens} />
          <TokenTable kind="other" tokens={scaleTokens} />
          <div className={styles.typeSample}>
            <code>Introduction · --font-display at --type-title</code>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "var(--type-title)", lineHeight: 1.05 }}>
              I love to solve people-oriented problems.
            </span>
          </div>
          <div className={styles.typeSample}>
            <code>Field story · --font-story</code>
            <span style={{ fontFamily: "var(--font-story)", fontSize: "var(--type-heading)" }}>
              A story about people, not a spec sheet.
            </span>
          </div>
          <div className={styles.typeSample}>
            <code>Reading text · .folio-body</code>
            <p className="folio-body">System sans at 1.0625rem with a 52ch measure keeps long explanations readable.</p>
          </div>
          <div className={styles.typeSample}>
            <code>Metadata · .section-label</code>
            <p className="section-label">01 / Simulation</p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="ref-space">
          <h2 id="ref-space">Spacing and layout</h2>
          <TokenTable kind="length" tokens={spaceTokens} />
        </section>

        <section className={styles.section} aria-labelledby="ref-actions">
          <h2 id="ref-actions">Buttons, links, focus and hover</h2>
          <p className={styles.note}>
            Press Tab to step through these and check the focus outline. Hover each for the color change.
            Hover and focus can&apos;t be forced in markup, so they are checked live here and by the accessibility suite.
          </p>
          <div className={styles.row}>
            <ButtonLink href="#ref-actions" variant="primary">Primary link</ButtonLink>
            <ButtonLink href="#ref-actions" variant="quiet">Quiet link</ButtonLink>
            <Button type="button" variant="quiet">Quiet button</Button>
            <Button type="button" variant="primary" disabled>Disabled</Button>
            <SiteLink href={routes.caseStudies}>Text link →</SiteLink>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="ref-rows">
          <h2 id="ref-rows">Project rows, diagram and photo frames</h2>
          <p className={styles.note}>The real project index, then one row with a long title to check wrapping at 320px.</p>
          <ProofChips />
          <ProjectRow
            number={4}
            title="A deliberately long project name to check title wrapping"
            category="Wrapping test"
            href={routes.caseStudies}
            proof="Rows keep one link and one tab stop however long the copy gets."
          >
            <PortfolioImage asset="basys3" alt="" />
          </ProjectRow>
        </section>
      </div>

      <section aria-label="Field story frame">
        <CommunityBridge />
      </section>

      <div className={`folio-frame ${styles.page}`}>
        <section className={styles.section} aria-labelledby="ref-replay">
          <h2 id="ref-replay">Evidence and replay states</h2>
          <p className={styles.note}>
            Flagship: waits at formation until View replay or scrolling activates it. Turn on reduced motion in
            DevTools (Rendering → Emulate CSS prefers-reduced-motion) to check manual mode and Reset. The two
            smaller variants below are the case-study and panel versions.
          </p>
        </section>
      </div>
      <FlagshipKeres />
      <div className={`folio-frame ${styles.page}`}>
        <div className={styles.row}>
          <KeresReplay variant="full" />
          <KeresReplay variant="panel" />
        </div>
      </div>
      <DebugLogTeaser />
    </div>
  );
}
