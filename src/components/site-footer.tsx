import { cacheLife } from "next/cache";
import Link from "next/link";

import { site } from "#content";
import { MoonReadout } from "@/components/moon-readout";
import { MotionToggle } from "@/components/motion-toggle";

// Cached so every page stays pre-rendered; refreshes daily, so the year rolls over on its own.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const ELSEWHERE = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "YouTube", href: site.links.youtube },
];

const rowLink = "inline-flex min-h-11 items-center";

/** Compact footer on every page (docs/design/Foot.dc.html). */
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="wrap flex flex-wrap items-center justify-between gap-8 pt-12 pb-10">
        <div className="flex min-w-0 flex-col gap-2.5">
          <p className="font-display text-[28px] leading-tight font-semibold tracking-[-0.02em]">{site.contact.heading}</p>
          <a href={`mailto:${site.email}`} className={`${rowLink} self-start text-[20px] break-all`}>
            {site.email}
          </a>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small">
            <li>
              <Link href={site.contact.messageHref} className={rowLink}>
                Send a Message&nbsp;<span aria-hidden="true">→</span>
              </Link>
            </li>
            {ELSEWHERE.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={`${rowLink} text-text-2 hover:text-text`}>
                  {link.label}&nbsp;<span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <MoonReadout />
      </div>
      <div className="border-t border-scope-edge light:border-border">
        <div className="wrap label flex flex-wrap items-center justify-between gap-3 pt-4 pb-6 text-muted">
          <span>
            © <CurrentYear /> {site.name} · {site.contact.bottomLine}
          </span>
          <span className="flex flex-wrap items-center gap-2">
            {/* Shown by the sound module once sound is on (DESIGN.md §9.6). */}
            <span data-keys-hint hidden className="px-1.5 text-ch2">
              Press 1–8
            </span>
            <Link href="/licenses" className={`${rowLink} px-1.5 text-muted hover:text-text`}>
              Licenses
            </Link>
            <Link href="/privacy" className={`${rowLink} px-1.5 text-muted hover:text-text`}>
              Privacy
            </Link>
            <MotionToggle />
          </span>
        </div>
      </div>
    </footer>
  );
}
