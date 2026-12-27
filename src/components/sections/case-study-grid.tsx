"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent, PointerEvent, Ref } from "react";
import { trackCaseStudyOpen } from "@/lib/analytics-events";
import { type Project, projects } from "@/content/projects";
import { CaseStudyTag } from "@/components/ui/case-study-tag";
import styles from "./case-study-grid.module.css";

type ProjectArtifactProps = {
  slug: string;
};

const filters = ["All", "Systems", "Hardware", "Embedded", "Backend", "Product", "Community"] as const;

const recommendedReading = [
  {
    title: "KERES",
    reason: "simulation, control, and verification",
    href: "/case-studies/keres",
  },
  {
    title: "ReBalance",
    reason: "strongest hardware/software thesis",
    href: "/case-studies/rebalance",
  },
  {
    title: "Spontus",
    reason: "full-stack marketplace trust system",
    href: "/case-studies/spontus",
  },
  {
    title: "Operation Surf",
    reason: "backend/API evidence",
    href: "/case-studies/operation-surf",
  },
] as const;

const flipStates = ["wait", "press", "release", "update"];

const digitSegments: Record<number, number[]> = {
  0: [0, 1, 2, 3, 4, 5],
  1: [1, 2],
  2: [0, 1, 6, 4, 3],
  3: [0, 1, 6, 2, 3],
  4: [5, 6, 1, 2],
  5: [0, 5, 6, 2, 3],
  6: [0, 5, 6, 4, 3, 2],
  7: [0, 1, 2],
  8: [0, 1, 2, 3, 4, 5, 6],
  9: [0, 1, 2, 3, 5, 6],
};

const segmentPaths = [
  "M22 8 H68 L76 16 L68 24 H22 L14 16 Z",
  "M72 22 L82 32 V60 L72 70 L62 60 V32 Z",
  "M72 76 L82 86 V114 L72 124 L62 114 V86 Z",
  "M22 122 H68 L76 130 L68 138 H22 L14 130 Z",
  "M18 76 L28 86 V114 L18 124 L8 114 V86 Z",
  "M18 22 L28 32 V60 L18 70 L8 60 V32 Z",
  "M22 65 H68 L76 73 L68 81 H22 L14 73 Z",
];

function getPointerRatio(event: PointerEvent<HTMLDivElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  return Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
}

function FlipThatDigitArtifact({ zone, instructionsId, onPointerZone, bodyRef }: {
  zone: number | null;
  instructionsId: string;
  onPointerZone: (zone: number | null) => void;
  bodyRef: Ref<HTMLDivElement>;
}) {
  const [clockDigit, setClockDigit] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockDigit((digit) => (digit + 1) % 10);
    }, 950);
    return () => window.clearInterval(timer);
  }, []);

  const displayDigit = zone ?? clockDigit;
  const activeSegments = digitSegments[displayDigit] ?? [];

  const handleArtifactPointer = (event: PointerEvent<HTMLDivElement>) => {
    onPointerZone(Math.min(flipStates.length - 1, Math.floor(getPointerRatio(event) * flipStates.length)));
  };

  return (
    <div
      className="project-artifact project-artifact--logic"
      aria-label="FPGA state machine artifact"
      onPointerMove={handleArtifactPointer}
      onPointerEnter={handleArtifactPointer}
      onPointerLeave={() => onPointerZone(null)}
      onPointerCancel={() => onPointerZone(null)}
      role="img"
    >
      <div className="flip-artifact__module">
        <div className="flip-artifact__module-header">
          <span>clk scan / debounced input</span>
          <span className="flip-artifact__mode">
            <i aria-hidden="true" />
            {zone === null ? "cycle" : "scrub"}
          </span>
        </div>

        <div className={`flip-artifact__body ${styles.previewBody}`} ref={bodyRef}>
          <svg
            aria-label={`Seven-segment display showing ${displayDigit}`}
            className="flip-artifact__display"
            role="img"
            viewBox="0 0 90 146"
          >
            <rect
              className="flip-artifact__housing"
              height="144"
              rx="10"
              width="88"
              x="1"
              y="1"
            />
            <rect
              className="flip-artifact__screen"
              height="132"
              rx="7"
              width="76"
              x="7"
              y="7"
            />
            {segmentPaths.map((path, index) => {
              const active = activeSegments.includes(index);
              return (
                <path
                  className={active ? "seven-seg-active" : "seven-seg-idle"}
                  d={path}
                  key={`${path}-${index}`}
                  style={{ animationDelay: `${index * 0.11}s` }}
                />
              );
            })}
            <circle className="flip-artifact__decimal" cx="80" cy="132" r="3" />
          </svg>

          <div className="flip-artifact__states">
            {flipStates.map((state, index) => {
              const active = index === zone;
              return (
                <div
                  className={`flip-artifact__state ${active ? "is-active" : ""}`}
                  key={state}
                >
                  <span className="flip-artifact__state-index">
                    {index + 1}
                  </span>
                  <span className="flip-artifact__state-label">{state}</span>
                </div>
              );
            })}

            <p className={`flip-artifact__note ${styles.previewInstructions}`}>
              <span className={styles.pointerInstructions}>
                Cycles 0-9 like a scanned seven-segment display; hover to scrub
                WAIT -&gt; PRESS -&gt; RELEASE -&gt; UPDATE.
              </span>
              <span className={styles.keyboardInstructions} id={instructionsId}>
                Use Left or Right Arrow to scrub. Enter opens the case study.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectArtifact({ slug }: ProjectArtifactProps) {
  if (slug === "keres") {
    return (
      <div
        className="project-artifact project-artifact--keres"
        aria-label="Abstract KERES experiment trace"
        role="img"
      >
        <div className="keres-card-trace" aria-hidden="true">
          <span className="keres-card-trace__asset">asset</span>
          {["01", "02", "03", "04", "05", "06"].map((node) => (
            <i key={node}>{node}</i>
          ))}
          <b />
        </div>
        <div className="keres-card-events">
          {['config', 'coordinate', 'control', 'record', 'replay'].map((event) => (
            <span key={event}>{event}</span>
          ))}
        </div>
        <p>simulation / PX4 / events / reproducible evidence</p>
      </div>
    );
  }

  if (slug === "rebalance") {
    return (
      <div
        className="project-artifact project-artifact--rebalance"
        aria-label="Sensor calibration artifact"
        role="img"
      >
        <div className="project-artifact__header">
          <span>sensor -&gt; calibration -&gt; cue</span>
          <strong>centered</strong>
        </div>
        <div className="artifact-balance">
          <span>L 52%</span>
          <i />
          <span>R 48%</span>
        </div>
        <div className="artifact-jitter" aria-hidden="true">
          {[34, 58, 41, 72, 50, 28, 64].map((height, index) => (
            <span
              key={`${height}-${index}`}
              style={{ "--bar-height": `${height}%` } as CSSProperties}
            />
          ))}
        </div>
        <p>RAW pressure / Web Serial / 4 FSR sensors</p>
      </div>
    );
  }

  if (slug === "operation-surf") {
    return (
      <div
        className="project-artifact project-artifact--workflow"
        aria-label="Backend operations workflow artifact"
        role="img"
      >
        <div className="workflow-map">
          {["volunteer", "event", "role", "api"].map((node) => (
            <span key={node}>{node}</span>
          ))}
        </div>
        <div className="workflow-rail" aria-hidden="true" />
        <p>CRUD / permissions / MongoDB / coordination</p>
      </div>
    );
  }

  if (slug === "spontus") {
    return (
      <div
        className={`project-artifact ${styles.spontusArtifact}`}
        aria-label="Marketplace trust pipeline artifact"
        role="img"
      >
        <div className={styles.spontusNodes}>
          {["team", "sponsor", "verify", "listing", "review"].map((node) => (
            <span key={node}>{node}</span>
          ))}
        </div>
        <div className={styles.spontusRails} aria-hidden="true">
          <i />
          <i />
        </div>
        <p>Marketplace / verification / Supabase / CI gates</p>
      </div>
    );
  }

  return (
    <div
      className="project-artifact project-artifact--learning"
      aria-label="IDE learning loop artifact"
      role="img"
    >
      <div className="learning-loop">
        {["explain", "quiz", "grade", "adapt"].map((step) => (
          <span key={step}>{step}</span>
        ))}
      </div>
      <p>local IDE loop / validated output / adaptive engine</p>
    </div>
  );
}

type CaseStudyGridProps = {
  trackLocation?: "home_grid" | "case_studies_page";
};

type PreviewScrub = { zone: number; input: "keyboard" | "pointer" };

function ProjectCard({ project, index, trackLocation }: {
  project: Project;
  index: number;
  trackLocation: NonNullable<CaseStudyGridProps["trackLocation"]>;
}) {
  const [scrub, setScrub] = useState<PreviewScrub | null>(null);
  const previewBody = useRef<HTMLDivElement>(null);
  const hasScrubbablePreview = project.slug === "flip-that-digit";
  const titleId = `case-study-title-${project.slug}`;
  const actionId = `case-study-action-${project.slug}`;
  const instructionsId = `case-study-preview-instructions-${project.slug}`;

  function revealPreviewOnFocus(event: FocusEvent<HTMLAnchorElement>) {
    const link = event.currentTarget;
    if (!link.matches(":focus-visible")) return;

    // Let native focus scrolling finish before revealing the display and hint together.
    requestAnimationFrame(() => {
      if (link === document.activeElement && link.matches(":focus-visible")) {
        previewBody.current?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      }
    });
  }

  function scrubWithKeyboard(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    setScrub((current) => {
      const start = current?.zone ?? (step > 0 ? -1 : 0);
      return { input: "keyboard", zone: (start + step + flipStates.length) % flipStates.length };
    });
  }

  function scrubWithPointer(zone: number | null) {
    setScrub((current) => {
      if (zone === null) return current?.input === "pointer" ? null : current;
      if (current?.input === "pointer" && current.zone === zone) return current;
      return { input: "pointer", zone };
    });
  }

  function endKeyboardScrub() {
    setScrub((current) => current?.input === "keyboard" ? null : current);
  }

  return (
    <>
      <Link
        aria-describedby={hasScrubbablePreview ? instructionsId : undefined}
        aria-keyshortcuts={hasScrubbablePreview ? "ArrowLeft ArrowRight" : undefined}
        aria-labelledby={`${titleId} ${actionId}`}
        className={styles.projectLink}
        href={project.href}
        onBlur={hasScrubbablePreview ? endKeyboardScrub : undefined}
        onClick={() => trackCaseStudyOpen(project.slug, trackLocation)}
        onFocus={hasScrubbablePreview ? revealPreviewOnFocus : undefined}
        onKeyDown={hasScrubbablePreview ? scrubWithKeyboard : undefined}
      >
        <article className={styles.project}>
          <div className={styles.copy}>
            <div className={styles.fileMeta}>
              <span>case file {String(index + 1).padStart(2, "0")}</span>
              <p>{project.label}</p>
            </div>
            <h2 id={titleId}>{project.title}</h2>
            <p className={styles.role}>Role: {project.role}</p>
            <p>{project.summary}</p>
            <p className={styles.evidence}>{project.evidence}</p>
            <p className={styles.note}>note: {project.note}</p>
            <div className={styles.tags}>
              {project.tags.map((tag) => (
                <CaseStudyTag key={tag} label={tag} />
              ))}
            </div>
          </div>
          <div className={styles.artifact}>
            <p className={styles.maturity}>{project.maturity}</p>
            {hasScrubbablePreview ? (
              <FlipThatDigitArtifact
                bodyRef={previewBody}
                instructionsId={instructionsId}
                onPointerZone={scrubWithPointer}
                zone={scrub?.zone ?? null}
              />
            ) : <ProjectArtifact slug={project.slug} />}
            <span className={styles.action} id={actionId}>View case study</span>
          </div>
        </article>
      </Link>
      {hasScrubbablePreview && (
        <span className="flip-artifact__status" role="status">
          {scrub?.input === "keyboard" ? `${flipStates[scrub.zone]}, digit ${scrub.zone}.` : ""}
        </span>
      )}
    </>
  );
}

export function CaseStudyGrid({
  trackLocation = "home_grid",
}: CaseStudyGridProps) {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("All");
  const visibleProjects =
    activeFilter === "All"
      ? projects
      : projects.filter((project) => project.categories.includes(activeFilter));

  return (
    <section className={styles.index} id="case-studies" aria-labelledby="case-studies-heading">
      <div className={styles.intro}>
        <h1 id="case-studies-heading">Case studies</h1>
        <p>
          Browse by discipline to see my role, technical decisions, and
          evidence from each project.
        </p>
      </div>
      <div className={styles.tools}>
        <div
          className={styles.filters}
          aria-label="Filter case studies"
          role="group"
        >
          {filters.map((filter) => (
            <button
              aria-pressed={activeFilter === filter}
              key={filter}
              onClick={() => setActiveFilter(filter)}
              type="button"
            >
              {filter}
            </button>
          ))}
        </div>
        <aside className={styles.readingOrder} aria-label="Recommended reading order">
          <p>Start here</p>
          <ol>
            {recommendedReading.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <strong>{item.title}</strong>
                  <span>{item.reason}</span>
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </div>
      <div className={styles.projectList}>
        {visibleProjects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} trackLocation={trackLocation} />
        ))}
      </div>
    </section>
  );
}
