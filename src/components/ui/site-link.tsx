import Link from "next/link";
import type { AnchorHTMLAttributes, ComponentProps, ReactNode } from "react";

type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
  onNavigate?: ComponentProps<typeof Link>["onNavigate"];
};

function usesNativeNavigation(href: string) {
  return (
    href.startsWith("http") ||
    href.startsWith("mailto:") ||
    href.startsWith("/assets/")
  );
}

export function SiteLink({ href, children, onNavigate, ...props }: SiteLinkProps) {
  if (usesNativeNavigation(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onNavigate={onNavigate} prefetch={false} {...props}>
      {children}
    </Link>
  );
}
