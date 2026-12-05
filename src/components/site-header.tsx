import Link from "next/link";

import { site } from "#content";
import { LogoMark } from "@/components/logo-mark";
import { SoundToggle } from "@/components/sound-toggle";
import { buttonVariants } from "@/components/ui/button";

export const SITE_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "Music", href: "/#music" },
  { label: "Lab", href: "/#lab" },
  { label: "About", href: "/#about" },
] as const;

export function SiteHeader() {
  return (
    <header className="wrap flex flex-wrap items-center justify-between gap-3 py-5">
      <Link
        href="/"
        className="flex min-h-11 items-center gap-2.5 no-underline font-display text-[17px] font-semibold text-text hover:text-text"
      >
        <LogoMark className="text-ch1" />
        <span translate="no">{site.name}</span>
      </Link>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-0.5 text-small">
        {SITE_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="flex min-h-11 items-center px-3 text-text-2 no-underline hover:text-text">
            {link.label}
          </Link>
        ))}
        <SoundToggle />
        <a href={site.resume} className={buttonVariants({ variant: "outline" })}>
          Resume
        </a>
      </nav>
    </header>
  );
}
