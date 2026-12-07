import type { Metadata } from "next";
import Link from "next/link";

import { type Arrangement, arrangementsPage as page } from "#content";
import { PageTransition, SharedTitle } from "@/components/page-transition";
import { arrangementTitleName } from "@/lib/shared-names";
import { DemoPlayer } from "@/components/demo-player";
import { Fact, isTodo, SHOW_TODOS, TodoOrSoon } from "@/components/todo";
import { buttonVariants } from "@/components/ui/button";
import { coverBars, demoWave, sortedArrangements, voicingLabel } from "@/lib/arrangements";
import { cn } from "@/lib/utils";

import { Catalog, type CatalogItem } from "./catalog";

export const metadata: Metadata = {
  title: page.title,
  description: page.lead,
  alternates: { canonical: "/music/arrangements" },
  openGraph: { url: "/music/arrangements", title: `${page.title} · Tasnim Ahmed`, description: page.lead },
};

const flag = (value: boolean | string) => value === true;

function Card({ a }: { a: Arrangement }) {
  const voicing = voicingLabel(a);
  return (
    <article
      aria-labelledby={`${a.slug}-title`}
      data-ch="ch2"
      className="card hover-card flex-row flex-wrap items-center gap-x-7 gap-y-5 p-6"
    >
      <span aria-hidden="true" className="card-spot" />
      <div aria-hidden="true" className="theme-dark flex h-[120px] flex-[0_0_120px] items-end gap-[3px] rounded-[14px] border bg-scope p-3.5">
        {coverBars(a.order).map((h, i) => (
          <div key={i} className="flex-1 rounded-[2px] bg-ch2 opacity-85" style={{ height: h }} />
        ))}
      </div>
      <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-2.5">
        <p className="label text-ch2">
          <span aria-hidden="true">●</span> {a.status}
        </p>
        <h2 id={`${a.slug}-title`} className="font-display text-[28px] leading-tight font-semibold tracking-[-0.02em]">
          {/* inline-block: a named element must be one box, or the transition is skipped. */}
          <SharedTitle name={arrangementTitleName(a.slug)}>
            <span className="inline-block">{a.title}</span>
          </SharedTitle>{" "}
          <span className="text-[18px] font-normal text-muted">· {a.artist}</span>
        </h2>
        <ul aria-label="Details" className="flex flex-wrap gap-2">
          <li className="chip">{voicing.short}</li>
          {(
            [
              ["parts", a.parts],
              ["difficulty", a.difficulty],
              ["length", a.length],
            ] as const
          )
            .filter(([, v]) => SHOW_TODOS || !isTodo(v))
            .map(([key, v]) => (
            <li key={key} className={isTodo(v) ? undefined : "chip"}>
              <Fact value={v} missing={key} />
            </li>
          ))}
        </ul>
        <DemoPlayer
          title={a.title}
          src={isTodo(a.preview) ? undefined : a.preview}
          wave={{ d: demoWave(a.order), width: 300, height: 36 }}
          size="card"
          todo={<TodoOrSoon>demo snippet</TodoOrSoon>}
          className="above mt-1"
        />
      </div>
      <div className="flex flex-[0_1_200px] flex-col items-stretch gap-2.5 max-sm:flex-[1_1_100%]">
        <Link href={`/music/arrangements/${a.slug}`} className={buttonVariants({ variant: "ch2" }, "stretched")}>
          View Arrangement <span aria-hidden="true" className="link-arrow">→</span>
        </Link>
      </div>
    </article>
  );
}

export default function ArrangementsPage() {
  const items: CatalogItem[] = sortedArrangements.map((a) => ({
    slug: a.slug,
    order: a.order,
    title: a.title,
    artist: a.artist,
    voicing: voicingLabel(a).short,
    difficulty: a.difficulty,
    solo: flag(a.solo),
    vpPart: flag(a.vpPart),
    learningTracks: flag(a.learningTracks),
    // Prices stay hidden while every arrangement is "Coming Soon"; sorting by price is a no-op until then.
    price: undefined,
    node: <Card a={a} />,
  }));

  return (
    <PageTransition>
      <main id="main" data-channel="ch2">
        <section className="wrap flex flex-wrap items-end justify-between gap-6 pt-14 pb-10 md:pt-20">
          <div className="flex max-w-[720px] flex-col gap-4">
            <nav aria-label="Breadcrumb" className="label text-muted">
              <ol className="flex flex-wrap gap-x-2">
                <li>Music</li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-text">
                  Arrangements
                </li>
              </ol>
            </nav>
            <p className="label text-ch2">{page.label}</p>
            <h1 className="font-display text-[clamp(44px,6vw,76px)] leading-[0.95] font-bold tracking-[-0.04em]">{page.title}</h1>
            <p className="text-body-lg text-text-2">{page.lead}</p>
          </div>
          <Link href={page.commission.href} className={buttonVariants({ variant: "secondary" }, "border-ch2 text-ch2 hover:border-ch2 hover:text-ch2")}>
            {page.commission.label} <span aria-hidden="true">→</span>
          </Link>
        </section>

        {/* In production, filter groups that match nothing are hidden (and the whole sidebar with them). */}
        <Catalog items={items} hideEmptyFilters={!SHOW_TODOS} />

        <section aria-labelledby="how-buying" className="border-y bg-bg-band">
          <div className="wrap flex flex-col gap-7 py-[72px] md:py-20">
            <div>
              <p className="label mb-2.5 text-ch2">{page.howBuying.label}</p>
              <h2 id="how-buying" className="text-h2">
                {page.howBuying.title}
              </h2>
            </div>
            <ol className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-5">
              {page.howBuying.steps.map((step, i) => (
                <li key={step.label} className={cn("border-t-2 pt-4", i === 0 ? "border-ch2" : "border-border-strong")}>
                  <p className={cn("label", i === 0 ? "text-ch2" : "text-muted")}>
                    {String(i + 1).padStart(2, "0")} · {step.label}
                  </p>
                  <h3 className="mt-2.5 mb-1.5 font-display text-[20px] font-semibold">{step.title}</h3>
                  <p className="text-small text-text-2">{isTodo(step.text) ? <TodoOrSoon>{step.text}</TodoOrSoon> : step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </PageTransition>
  );
}
