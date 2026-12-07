import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { caseStudies } from "#content";
import { MDXContent } from "@/components/case-study";
import { PageTransition, SharedTitle } from "@/components/page-transition";
import { projectTitleName } from "@/lib/shared-names";
import { Fact } from "@/components/todo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The whole page depends on the slug, so there is no shared shell to prefetch.
// Every listed slug is still prerendered at build time.
export const instant = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

const find = (slug: string) => caseStudies.find((c) => c.slug === slug);

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const study = find((await params).slug);
  if (!study) return {};
  const url = `/work/${study.slug}`;
  return {
    title: study.title,
    description: study.description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: `${study.title} · Case Study`, description: study.description },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const study = find((await params).slug);
  if (!study) notFound();
  return (
    <PageTransition key={study.slug}>
      <main id="main">
        {/* DESIGN.md §9.5: reading progress, a 2px CH1 line under the nav (CSS scroll timeline). */}
        <div aria-hidden="true" className="reading-progress" />
        <header className="wrap flex flex-col gap-[22px] pt-12 md:pt-16">
          <nav aria-label="Breadcrumb" className="label text-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link href="/work" className="inline-flex min-h-11 items-center text-muted hover:text-text">
                  Work
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text">
                {study.title}
              </li>
            </ol>
          </nav>
          <p className="label text-ch1">{study.label}</p>
          <SharedTitle name={projectTitleName(study.slug)}>
            <h1 className="font-display text-[clamp(48px,7vw,96px)] leading-[0.92] font-bold tracking-[-0.04em]">{study.title}</h1>
          </SharedTitle>
          <p className="max-w-[760px] text-[21px] leading-normal text-text-2">{study.lead}</p>
          <div className="flex flex-wrap gap-3">
            <a href={study.site.href} className={buttonVariants({ variant: "primary" })}>
              {study.site.label} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <dl className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-px overflow-hidden rounded-readout border bg-border">
            {study.overview.map((item) => (
              <div key={item.label} className="bg-bg px-5 py-[18px]">
                <dt className="label text-muted">{item.label}</dt>
                <dd className={cn("mt-2", item.accent && "text-ch1")}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="wrap pt-12">
          <figure className="theme-dark relative flex aspect-[16/8] items-center justify-center overflow-hidden rounded-photo border bg-scope max-sm:aspect-[4/3]">
            <svg viewBox="0 0 1200 600" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
              <defs>
                <pattern id="case-grid" width="60" height="30" patternUnits="userSpaceOnUse">
                  <path d="M60 0H0V30" fill="none" className="stroke-grid" />
                </pattern>
              </defs>
              <rect width="1200" height="600" fill="url(#case-grid)" />
            </svg>
            <figcaption className="relative px-6 text-center">
              <Fact value={study.hero} missing="hero screenshot" />
            </figcaption>
          </figure>
        </div>

        <section aria-label="Results" className="wrap flex flex-wrap gap-6 pt-12">
          {study.results.map((r) => (
            <div
              key={r.label}
              className={cn("flex min-w-0 flex-[1_1_auto] flex-col-reverse border-l-2 pl-[18px] sm:min-w-[200px]", r.quiet ? "border-border-strong" : "border-ch1")}
            >
              <p className="label mt-1.5 text-muted">{r.label}</p>
              <p className="font-display text-[clamp(40px,5vw,52px)] leading-none font-bold tracking-[-0.02em] tabular-nums sm:whitespace-nowrap">
                <span aria-hidden="true" data-countup="">
                  {r.value}
                </span>
                <span className="sr-only">{r.long ?? r.value}</span>
              </p>
            </div>
          ))}
        </section>

        {study.scale ? (
          <div className="wrap flex flex-col gap-2.5 pt-8">
            <ul aria-label="Scale" className="flex flex-wrap gap-2">
              {study.scale.items.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
            <p className="label text-muted">{study.scale.note}</p>
          </div>
        ) : null}

        <article aria-label={`${study.title} Case Study`} className="wrap">
          <MDXContent code={study.body} />
        </article>

        <nav aria-label="Next Project" className="wrap py-[72px] md:py-[104px]">
          <Link
            href={study.next.href}
            className="flex flex-wrap items-center justify-between gap-4 border-y py-8 text-text no-underline hover:text-text hover:no-underline"
          >
            <span className="label text-muted">Next Project</span>
            <span className="font-display text-[clamp(28px,4vw,40px)] leading-tight font-bold tracking-[-0.03em]">
              {study.next.title} <span aria-hidden="true" className="text-ch1">→</span>
            </span>
          </Link>
        </nav>
      </main>
    </PageTransition>
  );
}
