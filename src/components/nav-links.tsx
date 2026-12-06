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

function isCurrent(pathname: string, section?: string) {
  return !!section && (pathname === section || pathname.startsWith(`${section}/`));
}

/** Main nav links; the current section gets aria-current="page" and CH1 text. */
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
          "flex min-h-11 items-center px-3 no-underline",
          current ? "text-ch1 hover:text-ch1" : "text-text-2 hover:text-text",
        )}
      >
        {link.label}
      </Link>
    );
  });
}
