import type { Metadata } from "next";
import { Suspense } from "react";

import { site } from "#content";
import { PageTransition } from "@/components/page-transition";
import { turnstileSiteKey } from "@/lib/env";
import { ackWave, leadWave } from "@/lib/waves";

import { ContactForm, ContactFormFromUrl } from "./contact-form";

const copy = site.contactPage;

export const metadata: Metadata = {
  title: "Contact",
  description: copy.lead,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact", title: `Contact · ${site.name}`, description: copy.lead },
};

const asideLink =
  "flex min-h-11 items-center justify-between border-t text-text-2 no-underline hover:text-text hover:no-underline";

export default function ContactPage() {
  const formProps = {
    siteKey: turnstileSiteKey(),
    copy: { legend: copy.legend, button: copy.button, privacy: copy.privacy, success: copy.success },
    ackPath: ackWave,
  };
  return (
    <PageTransition>
      <main id="main">
        <section className="wrap flex flex-col gap-5 pt-14 pb-12 md:pt-20">
          <p className="label text-ch1">{copy.label}</p>
          <h1 className="font-display text-[clamp(44px,6vw,76px)] leading-[0.95] font-bold tracking-[-0.04em]">{copy.title}</h1>
          <p className="max-w-[640px] text-body-lg text-text-2">{copy.lead}</p>
          <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="block h-10 w-full" aria-hidden="true">
            <line x1="0" y1="20" x2="1200" y2="20" className="stroke-scope-axis light:stroke-border" />
            <path d={leadWave} fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="stroke-ch1 opacity-80" />
          </svg>
        </section>

        <section className="wrap flex flex-wrap items-start gap-6 pb-[72px] md:pb-[104px]">
          <div className="min-w-0 flex-[3_1_560px]">
            <Suspense fallback={<ContactForm {...formProps} initialTopic="job" />}>
              <ContactFormFromUrl {...formProps} />
            </Suspense>
          </div>

          <aside aria-label="Other Ways to Reach Me" className="flex min-w-0 flex-[2_1_320px] flex-col gap-6">
            <div className="card gap-1.5">
              <h2 className="label mb-2 text-muted">Direct</h2>
              <a href={`mailto:${site.email}`} className="flex min-h-11 items-center font-display text-[20px] break-all">
                {site.email}
              </a>
              <a href={site.links.linkedin} className={asideLink}>
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a href={site.links.github} className={asideLink}>
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a href={site.resume} className={asideLink}>
                Resume (PDF) <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="card gap-3">
              <h2 className="label text-ch1">● {site.statusChip}</h2>
              <p className="text-text-2">{copy.openTo}</p>
            </div>
            <div className="card gap-3">
              <h2 className="label text-ch2">Commissions</h2>
              <p className="text-text-2">{copy.commissions}</p>
            </div>
          </aside>
        </section>
      </main>
    </PageTransition>
  );
}
