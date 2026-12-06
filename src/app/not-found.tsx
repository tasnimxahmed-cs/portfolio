import type { Metadata } from "next";
import Link from "next/link";

import { site } from "#content";
import { PageTransition } from "@/components/page-transition";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <PageTransition>
        <main id="main">
          <div className="theme-dark relative border-y border-scope-edge bg-scope" aria-hidden="true">
            <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className="block h-[clamp(120px,16vw,200px)] w-full">
              <defs>
                <pattern id="nf-grid" width="60" height="26" patternUnits="userSpaceOnUse">
                  <path d="M60 0H0V26" fill="none" stroke="var(--color-grid)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="1200" height="160" fill="url(#nf-grid)" />
              <line x1="0" y1="80" x2="1200" y2="80" stroke="var(--color-ch1-glow)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            <p className="wrap label absolute inset-x-0 top-4 text-muted">
              <span className="text-ch1">● CH1</span> No Signal · 404
            </p>
          </div>
          <div className="wrap section-y flex flex-col items-center gap-[22px] text-center">
            <h1 className="text-h2">Page Not Found</h1>
            <p className="max-w-[520px] text-body-lg text-text-2">There’s nothing at this address. Head back to the home page to see my work.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/" className={buttonVariants()}>
                Back to Home
              </Link>
              <a href={site.resume} className={buttonVariants({ variant: "secondary" })}>
                Resume
              </a>
            </div>
          </div>
        </main>
      </PageTransition>
    </>
  );
}
