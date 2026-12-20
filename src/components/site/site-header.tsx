"use client";

import { Download } from "lucide-react";
import { usePathname } from "next/navigation";
import { SiteLink } from "@/components/ui/site-link";
import { navItems } from "@/content/site";
import { routes, siteHref } from "@/lib/routes";
import { MobileNav } from "./mobile-nav";

function isActivePath(pathname: string, href: string) {
  if (href === routes.home) {
    return pathname === routes.home;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const home = pathname === routes.home;

  return (
    <header className="site-header">
      <SiteLink
        aria-label={home ? undefined : "Brian Li Systems Lab home"}
        className="brand"
        href={routes.home}
      >
        <span className="brand__mark">BL</span>{" "}
        <span className="brand__text">Brian Li<span> / Systems Lab</span></span>
        {home && <span className="brand__destination"> home</span>}
      </SiteLink>
      <nav aria-label="Primary navigation" className="site-header__nav">
        {navItems.map((item) => (
          <SiteLink
            aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
            className={`site-header__link${
              isActivePath(pathname, item.href) ? " site-header__link--active" : ""
            }`}
            href={siteHref(pathname, item.href)}
            key={item.href}
          >
            {item.label}
            {item.icon ? (
              <Download aria-hidden="true" size={16} strokeWidth={2.5} />
            ) : null}
          </SiteLink>
        ))}
      </nav>
      <MobileNav />
    </header>
  );
}
