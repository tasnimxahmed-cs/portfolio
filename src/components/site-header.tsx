import Link from "next/link";

import { site } from "#content";
import { LogoMark } from "@/components/logo-mark";
import { MobileMenu } from "@/components/mobile-menu";
import { NavLinks } from "@/components/nav-links";
import { SoundToggle } from "@/components/sound-toggle";
import { buttonVariants } from "@/components/ui/button";

/** Shared nav on every page (docs/design/Nav.dc.html). */
export function SiteHeader() {
  return (
    <header className="site-nav relative border-b border-scope-edge light:border-border">
      <div className="wrap flex items-center justify-between gap-3 py-5 md:flex-wrap">
        <Link
          href="/"
          className="logo-link flex min-h-11 min-w-0 items-center gap-2.5 no-underline font-display text-[17px] font-semibold text-text hover:text-text"
        >
          <LogoMark className="logo-mark text-ch1" />
          <span translate="no" className="whitespace-nowrap">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 text-small md:flex-wrap md:gap-0.5">
          {/* Below 768px the links and Sound live in the Menu sheet. */}
          <div className="flex flex-wrap items-center gap-0.5 max-md:hidden">
            <NavLinks />
            <SoundToggle />
          </div>
          <a href={site.resume} className={buttonVariants({ variant: "outline" }, "max-md:px-4")}>
            Resume
          </a>
          <MobileMenu />
        </nav>
      </div>
      {/* The route-change scanline (DESIGN.md §9.6); shown only during a view transition. */}
      <span aria-hidden="true" className="nav-scan" />
    </header>
  );
}
