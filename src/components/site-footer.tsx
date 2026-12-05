import { cacheLife } from "next/cache";
import Link from "next/link";

import { site } from "#content";
import { SITE_LINKS } from "@/components/site-header";
import { SkyCard } from "@/components/sky-card";
import { buttonVariants } from "@/components/ui/button";

// Cached so the page stays pre-rendered; refreshes daily, so the year rolls over on its own.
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

const columnLink = "flex min-h-11 items-center text-text-2 no-underline hover:text-text";

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t bg-bg-band">
      <div className="wrap flex flex-wrap gap-x-16 gap-y-12 pt-18 pb-16 md:pt-22">
        <div className="flex min-w-0 flex-[3_1_440px] flex-col gap-[18px]">
          <p className="label text-ch1">{site.contact.label}</p>
          <h2 className="text-h2 leading-none">{site.contact.heading}</h2>
          <p className="max-w-[520px] text-text-2">{site.contact.line}</p>
          <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center self-start font-display text-[24px] break-all">
            {site.email}
          </a>
          <div className="flex flex-wrap gap-3">
            <a href={site.contact.messageHref} className={buttonVariants()}>
              Send a Message
            </a>
            <a href={site.resume} className={buttonVariants({ variant: "secondary" })}>
              Resume
            </a>
          </div>
        </div>
        <nav aria-labelledby="footer-site" className="flex flex-[1_1_140px] flex-col">
          <h2 id="footer-site" className="label mb-2 font-mono text-muted">
            Site
          </h2>
          {SITE_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={columnLink}>
              {link.label}
            </Link>
          ))}
        </nav>
        <nav aria-labelledby="footer-elsewhere" className="flex flex-[1_1_140px] flex-col">
          <h2 id="footer-elsewhere" className="label mb-2 font-mono text-muted">
            Elsewhere
          </h2>
          {ELSEWHERE.map((link) => (
            <a key={link.href} href={link.href} className={columnLink}>
              {link.label}&nbsp;<span aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>
        <SkyCard />
      </div>
      <div className="wrap label flex flex-wrap justify-between gap-3 border-t pt-5 pb-7 text-muted">
        <span>
          © <CurrentYear /> {site.name}
        </span>
        <span>{site.contact.bottomLine}</span>
      </div>
    </footer>
  );
}
