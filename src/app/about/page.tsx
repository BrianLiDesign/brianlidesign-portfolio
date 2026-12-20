import Image from "next/image";
import {
  Accessibility,
  BadgeCheck,
  Code,
  Cpu,
  GitBranch,
  HeartHandshake,
  Monitor,
  Package,
  PenTool,
  Shield,
  Users,
  Video,
  Waves,
  Wrench,
} from "lucide-react";
import type { CareerEntry, CareerIconName } from "@/content/about";
import {
  aboutIntro,
  story,
  storyPhotos,
  workExperience,
  leadershipExperience,
  education,
  workingPrinciples,
  currentlyLearning,
  technicalSkills,
} from "@/content/about";
import { Tag } from "@/components/ui/tag";
import { ButtonLink } from "@/components/ui/button";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedButtonLink } from "@/components/analytics/tracked-button-link";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/metadata";
import { professionalPositioning } from "@/content/positioning";
import styles from "./about.module.css";

export const metadata = createPageMetadata({
  title: "About — Brian Li",
  description: `Brian Li is a ${professionalPositioning.title} building reliable systems across ${professionalPositioning.focusAreas}.`,
  path: routes.about,
  image: "/assets/images/personal/brian-li-portrait-vertical.jpg",
  imageAlt: "Portrait of Brian Li",
});

const asideIcons: Record<string, React.ElementType> = {
  waves: Waves,
  users: Users,
  video: Video,
  "pen-tool": PenTool,
  wrench: Wrench,
};

const careerIcons: Record<CareerIconName, React.ElementType> = {
  accessibility: Accessibility,
  "badge-check": BadgeCheck,
  "git-branch": GitBranch,
  "heart-handshake": HeartHandshake,
  shield: Shield,
  monitor: Monitor,
};

const skillIcons: Record<string, React.ElementType> = {
  code: Code,
  package: Package,
  cpu: Cpu,
};

const technicalSkillSvgIcons: Record<string, string> = {
  C: "/assets/images/icons/c.svg",
  Python: "/assets/images/icons/python.svg",
  SystemVerilog: "/assets/images/icons/systemverilog.svg",
  Assembly: "/assets/images/icons/assembly.svg",
  TypeScript: "/assets/images/icons/typescript.svg",
  JavaScript: "/assets/images/icons/javascript.svg",
  "HTML/CSS": "/assets/images/icons/html.svg",
  "Next.js": "/assets/images/icons/nextjs.svg",
  React: "/assets/images/icons/react.svg",
  "Node.js": "/assets/images/icons/nodejs.svg",
  "MongoDB/Mongoose": "/assets/images/icons/mongodb.svg",
  Git: "/assets/images/icons/git.svg",
  "VS Code": "/assets/images/icons/microsoft-visual-studio-code.svg",
  "Basys3 / FPGA": "/assets/images/icons/xilinx.svg",
  Arduino: "/assets/images/icons/arduino.svg",
  Figma: "/assets/images/icons/figma.svg",
  SolidWorks: "/assets/images/icons/solidworks.svg",
  "Rhinoceros 3D": "/assets/images/icons/rhinoceros-3d.svg",
  "Adobe Illustrator": "/assets/images/icons/adobe-illustrator.svg",
};

function SkillTag({ skill }: { skill: string }) {
  const svgPath = technicalSkillSvgIcons[skill];

  return (
    <Tag className={svgPath ? "tag--with-icon" : undefined}>
      {svgPath ? (
        <Image src={svgPath} alt="" width={13} height={13} className="tag__icon" aria-hidden="true" />
      ) : null}
      <span>{skill}</span>
    </Tag>
  );
}

function CareerCard({ entry }: { entry: CareerEntry }) {
  const FallbackIcon = careerIcons[entry.fallbackIcon];

  return (
    <article className={styles.entry}>
      <div>
        <div className={styles.entryHeader}>
          <div className={styles.entryMark} aria-hidden="true">
            {entry.organizationMark ? (
              <Image
                alt=""
                className={styles.entryMarkImage}
                height={44}
                src={entry.organizationMark.src}
                width={44}
              />
            ) : FallbackIcon ? (
              <FallbackIcon className={styles.entryIcon} size={22} />
            ) : null}
          </div>
          <div className={styles.entryIdentity}>
            <p className={styles.entryRole}>{entry.role}</p>
            <h3>{entry.organization}</h3>
          </div>
        </div>
        <div className={styles.entryMeta}>
          <p className={styles.entryPeriod}>{entry.period}</p>
          {entry.status === "current" ? <span className={styles.entryStatus}>Current</span> : null}
        </div>
      </div>
      <div className={styles.entryDetails}>
        <p>{entry.scope}</p>
        {entry.bullets?.length ? (
          <ul className={styles.entryBullets}>
            {entry.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        ) : null}
        <div className={styles.entryFooter}>
          <div className="tag-list">
            {entry.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
          {entry.relatedHref ? (
            <ButtonLink className={styles.entryLink} href={entry.relatedHref} variant="quiet">
              View related case study
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default function AboutPage() {
  const storyPhotosWithSrc = storyPhotos.filter((photo) => photo.src);

  return (
    <div className={styles.page}>
      {/* Section 1 — Hero intro */}
      <section className={styles.hero}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.label}>{aboutIntro.label}</p>
            <h1>{aboutIntro.heading}</h1>
            <p className={styles.lead}>{aboutIntro.lead}</p>
            <blockquote className={styles.motto}>
              <span aria-hidden="true" className={styles.mottoMark}>
                ≋
              </span>
              {aboutIntro.motto}
            </blockquote>
          </div>
          <div className={styles.portrait}>
            <div className={styles.portraitFrame}>
              <Image
                alt="Brian Li portrait"
                fill
                priority
                sizes="(max-width: 560px) 104px, (max-width: 980px) 180px, 320px"
                src="/assets/images/personal/brian-li-portrait-square.jpg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — My story */}
      <section className={styles.section}>
        <div className={styles.storyGrid}>
          <div>
            {story.paragraphs.slice(0, 2).map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}

            {storyPhotosWithSrc.length > 0 ? (
              <div className={styles.photoRow}>
                {storyPhotosWithSrc.map((photo) => (
                  <figure className={styles.photo} key={photo.caption}>
                    {photo.src ? (
                      <Image
                        alt={photo.alt}
                        className={styles.photoImage}
                        fill
                        sizes="(max-width: 560px) 100vw, 50vw"
                        src={photo.src}
                      />
                    ) : (
                      <span className={styles.photoPlaceholder} aria-label={photo.alt} role="img">
                        <span className={styles.photoPlaceholderIcon}>◻</span>
                      </span>
                    )}
                    <figcaption className={styles.caption}>{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
            ) : null}

            {story.paragraphs.slice(2).map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
          <aside className={styles.aside}>
            <h2 className={styles.asideHeading}>{story.aside.heading}</h2>
            <ul className={styles.asideList}>
              {story.aside.items.map((item) => {
                const Icon = asideIcons[item.icon];
                return (
                  <li key={item.text}>
                    {Icon ? <Icon aria-hidden="true" className={styles.asideIcon} size={16} /> : null}
                    <span>{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </section>

      {/* Section 3 - Work experience */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.label}>Work experience</p>
            <h2>Testing, simulation, software, and support in real operating contexts.</h2>
          </div>
          <p className={styles.sectionIntro}>
            Scope first, with metrics included only when they make the work easier to understand.
          </p>
        </div>
        <div className={styles.experience}>
          {workExperience.map((entry) => (
            <CareerCard entry={entry} key={entry.id} />
          ))}
        </div>
      </section>

      {/* Section 4 - Leadership and community */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.label}>Leadership &amp; community</p>
            <h2>Current roles guiding technical work and community outcomes.</h2>
          </div>
          <p className={styles.sectionIntro}>
            Project direction, developer support, and engineering work grounded in the people it serves.
          </p>
        </div>
        <div className={styles.experience}>
          {leadershipExperience.map((entry) => (
            <CareerCard entry={entry} key={entry.id} />
          ))}
        </div>
      </section>

      {/* Section 5 - Education */}
      <section className={styles.section}>
        <p className={styles.label}>Education</p>
        <h2>{education.school}</h2>
        <div className={styles.fieldNotes}>
          <p>
            <span>degree:</span> {education.degree}
          </p>
          <p>
            <span>expected:</span> {education.expected}
          </p>
        </div>
        <div className={styles.coursework}>
          <p className={styles.subLabel}>Relevant coursework</p>
          <div className="tag-list">
            {education.coursework.map((course) => (
              <Tag key={course}>{course}</Tag>
            ))}
          </div>
        </div>
        <div className={styles.coursework}>
          <p className={styles.subLabel}>Campus involvement</p>
          <div className="tag-list">
            {education.affiliations.map((affiliation) => (
              <Tag key={affiliation}>{affiliation}</Tag>
            ))}
          </div>
        </div>
        {education.highschool ? (
          <div className={styles.highschool}>
            <h2>{education.highschool.school}</h2>
            <div className={styles.fieldNotes}>
              <p>
                <span>graduated:</span> {education.highschool.graduated}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {/* Section 6 - Technical strengths */}
      <section className={styles.section} id="technical-skills">
        <p className={styles.label}>Technical strengths</p>
        <div className={styles.skillGrid}>
          {technicalSkills.map((group) => {
            const Icon = skillIcons[group.icon];
            return (
              <div className={styles.skillGroup} key={group.label}>
                <p className={styles.skillLabel}>
                  {Icon ? <Icon aria-hidden="true" className={styles.asideIcon} size={16} /> : null}
                  {group.label}
                </p>
                <div className="tag-list">
                  {group.skills.map((skill) => (
                    <SkillTag key={skill} skill={skill} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.label}>Working principles</p>
            <h2>Understandable, local, human - in practice.</h2>
          </div>
          <p className={styles.sectionIntro}>
            These are the behaviors behind the motto, not just portfolio copy.
          </p>
        </div>
        <div className={styles.principles}>
          {workingPrinciples.map((principle) => (
            <article key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.label}>Currently learning</p>
        <div className="tag-list">
          {currentlyLearning.map((item) => (
            <Tag key={item}>{item}</Tag>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <h2>
          If you are building reliable systems around {professionalPositioning.focusAreas}, I would be glad to talk.
        </h2>
        <div className={styles.actions} aria-label="About page actions" role="group">
          <TrackedAnchor
            analytics={{
              kind: "contact",
              channel: "Email",
              location: "about_cta",
            }}
            className="button button--primary"
            href="mailto:brian.li.social@gmail.com"
          >
            Email Brian
          </TrackedAnchor>
          <TrackedButtonLink href={routes.resumePdf} location="about_cta" variant="quiet">
            Download resume
          </TrackedButtonLink>
          <ButtonLink href={routes.caseStudies} variant="quiet">
            View case studies
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
