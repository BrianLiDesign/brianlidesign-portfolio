"use client";

import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { trackCaseStudyOpen } from "@/lib/analytics-events";
import { SiteLink } from "./site-link";

type ProjectRowProps = {
  title: string;
  href: string;
  category: string;
  proof: string;
  children: ReactNode;
  number: number;
};

export function ProjectRow({ title, href, category, proof, children, number }: ProjectRowProps) {
  return (
    <SiteLink className="folio-row" href={href}
      onClick={() => trackCaseStudyOpen(href.split("/").pop() ?? title, "home_index")}>
      <span className="section-label">{String(number).padStart(2, "0")} / {category}</span>
      <h3>{title} <ArrowUpRight aria-hidden="true" size={20} /></h3>
      <p className="folio-body">{proof}</p>
      <span className="folio-art">
        {children}
      </span>
    </SiteLink>
  );
}
