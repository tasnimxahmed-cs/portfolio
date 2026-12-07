"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { label: "Work", href: "/work", section: "/work" },
  { label: "Music", href: "/music/arrangements", section: "/music" },
  { label: "Lab", href: "/#lab" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/contact", section: "/contact" },
] as const;

export function isCurrent(pathname: string, section?: string) {
  return !!section && (pathname === section || pathname.startsWith(`${section}/`));
}

/**
 * Main nav links. The current section gets aria-current="page", the page's
 * channel color and a 2px indicator that slides between links through the
 * route's view transition (DESIGN.md §9.8); the others draw an underline on hover.
 */
export function NavLinks() {
  const pathname = usePathname();
  return NAV_LINKS.map((link) => {
    const current = isCurrent(pathname, "section" in link ? link.section : undefined);
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={current ? "page" : undefined}
        className={cn(
          "nav-link flex min-h-11 items-center px-3 no-underline",
          current ? "text-(--glow) hover:text-(--glow)" : "text-text-2 hover:text-text",
        )}
      >
        {link.label}
        {current && <span aria-hidden="true" className="nav-indicator" />}
      </Link>
    );
  });
}
