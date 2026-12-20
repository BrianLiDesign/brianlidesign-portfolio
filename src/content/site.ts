import { routes } from "@/lib/routes";
import { professionalPositioning } from "./positioning";

export const navItems = [
  {
    label: "Case Studies",
    href: routes.caseStudies,
    description: "project evidence",
    icon: false,
  },
  {
    label: "Debug Log",
    href: routes.debugLog,
    description: "engineering decisions",
    icon: false,
  },
  {
    label: "About",
    href: routes.about,
    description: "background and values",
    icon: false,
  },
  {
    label: "Resume",
    href: routes.resumePdf,
    description: "PDF resume",
    icon: true,
  },
] as const;

export const hero = {
  meta: professionalPositioning.title,
  school: "Cal Poly SLO",
  title: "I love to solve people‑oriented problems.",
  summary:
    "A systems lab notebook spanning software verification, simulation, embedded engineering, and community technology - designed for the messy path between raw data and dependable behavior.",
  focus: "I test software at Boeing with Python and pytest. At Booz Allen Hamilton, I used simulations to compare how drones coordinate.",
};

export const proofChips = [
  {
    title: "KERES",
    category: "Simulation",
    proof: "A multi-drone simulation with PX4 control and replay for comparing coordination strategies.",
    href: routes.keres,
    image: "ring-sketch",
  },
  {
    title: "ReBalance",
    category: "Sensor feedback",
    proof: "Four pressure sensors and a Web Serial connection turn noisy readings into a balance cue.",
    href: routes.rebalance,
    image: "rebalance",
  },
  {
    title: "Flip That Digit",
    category: "Embedded systems",
    proof: "A Basys3 game that handles button presses and releases with SystemVerilog and Assembly.",
    href: routes.flipThatDigit,
    image: "basys3",
  },
] as const;

export const signalStages = [
  "raw data",
  "calibration",
  "control loops",
  "human feedback",
  "debug notes",
] as const;

export const howIWork = [
  "Prototype under constraints",
  "Debug before polishing",
  "Explain tradeoffs clearly",
] as const;

export const communityBridge = {
  label: "Field context",
  title: "Useful feedback for real people.",
  lines: [
    "Teaching seniors through Digital Ready Hawaii showed me that technology earns trust when people can understand what it is doing and what to do next.",
    "That lesson guides projects for volunteers, patients, and local communities: expose the system state, reduce noise, and make the next action clear.",
  ],
};

export const sourceCodeUrl =
  "https://github.com/BrianLiDesign/brianlidesign-portfolio" as const;

export const contactEmailHref = "mailto:brian.li.social@gmail.com";

export const footerLinks = [
  {
    label: "Email",
    href: contactEmailHref,
    icon: "/assets/images/icons/email.svg",
  },
  {
    label: "GitHub",
    href: "https://github.com/BrianLiDesign/",
    icon: "/assets/images/icons/github.svg",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/brianlidesign/",
    icon: "/assets/images/icons/linkedin.svg",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@brianlidesign/",
    icon: "/assets/images/icons/youtube.svg",
  },
] as const;
