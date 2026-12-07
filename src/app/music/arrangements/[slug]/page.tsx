import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { arrangementsPage as page, site } from "#content";
import { PageTransition, SharedTitle } from "@/components/page-transition";
import { arrangementTitleName } from "@/lib/shared-names";
import { DemoPlayer } from "@/components/demo-player";
import { Fact, isTodo, SHOW_TODOS, Todo, TodoOrSoon } from "@/components/todo";
import { demoWave, findArrangement, sortedArrangements, voicingLabel, voicingOf } from "@/lib/arrangements";
import { cn } from "@/lib/utils";

// The whole page depends on the slug, so there is no shared shell to prefetch.
// Every listed slug is still prerendered at build time.
export const instant = false;

export function generateStaticParams() {
  return sortedArrangements.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/music/arrangements/[slug]">): Promise<Metadata> {
  const a = findArrangement((await params).slug);
  if (!a) return {};
  const url = `/music/arrangements/${a.slug}`;
  const description = `${a.title} (${a.artist}), an a cappella arrangement by ${site.name}. ${a.status}.`;
  return {
    title: `${a.title} · Arrangement`,
    description,
    alternates: { canonical: url },
    openGraph: { url, title: `${a.title} · A Cappella Arrangement`, description },
  };
}

const yesNo = (value: boolean | string, yes: string, no: string) =>
  typeof value === "boolean" ? (value ? yes : no) : value;

const PACKAGE = [
  { name: "Full Score", format: "PDF", detail: "page count" },
  { name: "Full Demo", format: "MP3", detail: "length" },
  { name: "Learning Tracks · One Per Part, Part Up Front", format: "MP3", detail: "part list" },
  { name: "Learning Tracks · Each Part Alone", format: "MP3", detail: "optional" },
  { name: "Notation File", format: "MusicXML", detail: "optional" },
];

function SectionTitle({ n, label, title, id }: { n: string; label: string; title: string; id: string }) {
  return (
    <div>
      <p className="label mb-2.5 text-ch2">
        {n} · {label}
      </p>
      <h2 id={id} className="font-display text-[clamp(30px,4vw,36px)] leading-tight font-bold tracking-[-0.03em]">
        {title}
      </h2>
    </div>
  );
}

export default async function ArrangementPage({ params }: PageProps<"/music/arrangements/[slug]">) {
  const a = findArrangement((await params).slug);
  if (!a) notFound();
  const voicing = voicingLabel(a);
  const parts = voicingOf(a).filter((p) => p.abbr !== "VP");
  const others = sortedArrangements.filter((o) => o.slug !== a.slug);
  const chips: [string, string][] = [
    ["parts", a.parts],
    ["difficulty", a.difficulty],
    ["length", a.length],
    ["key", a.key],
    ["solo", yesNo(a.solo, "Solo", "No Solo")],
    ["VP part", yesNo(a.vpPart, "Written VP Part", "No VP Part")],
  ];

  const ranges = parts.map((p) => ({
    part: p.part,
    range: Array.isArray(a.ranges) ? a.ranges.find((r) => r.part === p.part)?.range : undefined,
  }));
  // In production, unfilled cards are left out, and a section with nothing left goes too.
  const showSamples = SHOW_TODOS;
  const showRanges = SHOW_TODOS || ranges.some((r) => r.range);
  const showPreview = showSamples || showRanges;
  const faq = page.faq.filter((item) => SHOW_TODOS || !isTodo(item.a));
  const sectionNo = (n: number) => String(showPreview ? n : n - 1).padStart(2, "0");

  return (
    <PageTransition key={a.slug}>
      <main id="main" data-channel="ch2">
        <section className="wrap flex flex-wrap items-start gap-10 pt-12 pb-16 md:pt-14">
          <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-5">
            <nav aria-label="Breadcrumb" className="label text-muted">
              <ol className="flex flex-wrap items-center gap-x-2">
                <li>
                  <Link href="/music/arrangements" className="inline-flex min-h-11 items-center text-muted hover:text-text">
                    Arrangements
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-text">
                  {a.title}
                </li>
              </ol>
            </nav>
            <p className="label text-ch2">● {a.status}</p>
            <SharedTitle name={arrangementTitleName(a.slug)}>
              <h1 className="font-display text-[clamp(48px,7vw,92px)] leading-[0.92] font-bold tracking-[-0.04em]">{a.title}</h1>
            </SharedTitle>
            <p className="text-body-lg text-text-2">
              {a.artist} · Arranged by {site.name}
            </p>
            <ul aria-label="Details" className="flex flex-wrap items-center gap-2">
              <li className="chip">{voicing.short}</li>
              {voicing.divisi ? <li className="chip">{voicing.divisi}</li> : null}
              {chips
                .filter(([, v]) => SHOW_TODOS || !isTodo(v))
                .map(([key, v]) => (
                <li key={key} className={isTodo(v) ? "text-small" : "chip"}>
                  <Fact value={v} missing={key} />
                </li>
              ))}
            </ul>
            {SHOW_TODOS || !isTodo(a.description) ? (
              <p className="max-w-[640px] text-[18px] leading-[1.65] text-text-2">
                <Fact value={a.description} missing="description" />
              </p>
            ) : null}
            <div className="theme-dark flex flex-col gap-3.5 rounded-card border bg-scope px-[22px] py-5">
              <div className="label flex justify-between text-muted">
                <span>
                  <span className="text-ch2">● CH2</span> Demo Snippet
                </span>
                {isTodo(a.preview) && <span>0:00 / 0:30</span>}
              </div>
              {isTodo(a.preview) && (
                <svg viewBox="0 0 600 70" preserveAspectRatio="none" className="block h-[70px] w-full" aria-hidden="true">
                  <path d={demoWave(a.order, 600, 70)} fill="none" strokeWidth="1.6" className="stroke-ch2-dim" />
                </svg>
              )}
              <DemoPlayer
                title={a.title}
                src={isTodo(a.preview) ? undefined : a.preview}
                wave={{ d: demoWave(a.order, 600, 70), width: 600, height: 70 }}
                size="panel"
                todo={<TodoOrSoon>{a.preview ?? "demo snippet"}</TodoOrSoon>}
              />
            </div>
          </div>

          <aside aria-labelledby="purchase-title" className="card min-w-0 flex-[2_1_340px] gap-4">
            <h2 id="purchase-title" className="label text-muted">
              {page.purchase.label}
            </h2>
            {/* No price while the arrangement is "Coming Soon". */}
            <p className="font-display text-[44px] leading-none font-bold tracking-[-0.02em]">{a.status}</p>
            <button
              type="button"
              disabled
              className="min-h-[52px] cursor-not-allowed rounded-full border border-ch2-dim bg-ch2-dim/40 text-[16px] font-semibold text-text-2"
            >
              {page.purchase.button}
            </button>
            <Link href={page.purchase.notify.href} className="flex min-h-11 items-center justify-center text-small text-ch2 decoration-ch2 hover:text-ch2">
              {page.purchase.notify.label}&nbsp;<span aria-hidden="true">→</span>
            </Link>
            <ul aria-label="Included" className="flex flex-col gap-2.5 border-t pt-4 text-small text-text-2">
              {page.purchase.included.map((item) => (
                <li key={item}>
                  <span aria-hidden="true" className="text-ch2">
                    ✓
                  </span>{" "}
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-1.5 border-t pt-4">
              <p className="label text-muted">{page.purchase.secure}</p>
              <p className="text-small">
                {isTodo(page.purchase.license) ? (
                  <TodoOrSoon>{page.purchase.license ?? "license"}</TodoOrSoon>
                ) : (
                  page.purchase.license
                )}
              </p>
            </div>
          </aside>
        </section>

        {showPreview ? (
        <section aria-labelledby="preview-title" className="wrap flex flex-col gap-6 pb-16">
          <SectionTitle n="01" label="Free Preview" title="Read and Hear Before You Buy" id="preview-title" />
          <div className="flex flex-wrap gap-5">
            {showSamples ? (
            <div className="card min-w-0 flex-[2_1_520px] gap-4">
              <h3 className="font-display text-[20px] font-semibold">Sample Score Pages</h3>
              <div className="flex flex-wrap gap-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    aria-hidden="true"
                    className="relative flex aspect-[8.5/11] min-w-0 flex-[1_1_200px] flex-col gap-3.5 overflow-hidden rounded-[8px] bg-[#e9eeec] p-[18px]"
                  >
                    {Array.from({ length: 6 }, (_, i) => (
                      <div key={i} className="h-[30px] bg-[repeating-linear-gradient(#9aa8a3_0_1px,transparent_1px_7px)]" />
                    ))}
                    <span className="label absolute inset-0 flex -rotate-30 items-center justify-center text-[28px] text-[rgba(5,8,10,0.18)]">
                      Preview
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-small text-muted">
                <Todo>sample pages</Todo> · Watermarked preview images, not the PDF.
              </p>
            </div>
            ) : null}
            {showRanges ? (
            <div className="card min-w-0 flex-[1_1_300px] gap-3">
              <h3 className="font-display text-[20px] font-semibold">Voice Ranges</h3>
              <dl>
                {ranges.map(({ part, range }) => (
                  <div key={part} className="flex justify-between gap-3 border-t py-2.5 text-small">
                    <dt className="text-text-2">{part}</dt>
                    <dd className="label text-muted">{range ?? <TodoOrSoon>Low – High</TodoOrSoon>}</dd>
                  </div>
                ))}
              </dl>
            </div>
            ) : null}
          </div>
        </section>
        ) : null}

        <section aria-labelledby="package-title" className="wrap flex flex-col gap-6 pb-16">
          <SectionTitle n={sectionNo(2)} label="Full Package" title="What You Get After Checkout" id="package-title" />
          <ul className="card gap-0 px-7 py-2 max-[399px]:px-5">
            {PACKAGE.map((f, i) => (
              <li key={f.name} className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 py-4", i > 0 && "border-t")}>
                <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true" className="flex-none">
                  <rect x="2" y="8" width="12" height="9" rx="2" fill="none" strokeWidth="1.5" className="stroke-ch2" />
                  <path d="M5 8V5.5a3 3 0 0 1 6 0V8" fill="none" strokeWidth="1.5" className="stroke-ch2" />
                </svg>
                <span className="min-w-0 flex-[1_1_260px] text-[17px]">{f.name}</span>
                <span className="chip">{f.format}</span>
                <span className="text-small">
                  <Todo>{f.detail}</Todo>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-title" className="wrap flex flex-wrap gap-10 pb-[72px] md:pb-[88px]">
          <div className="flex-[1_1_220px]">
            <SectionTitle n={sectionNo(3)} label="Questions" title="License and Delivery" id="faq-title" />
          </div>
          <div className="min-w-0 flex-[3_1_600px] border-b text-text-2">
            {faq.map((item, i) => (
              <details key={item.q} open={i === 0} className="group border-t">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-[19px] text-text [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden="true" className="text-ch2 transition-transform duration-150 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-4">
                  {isTodo(item.a) ? <Todo>{item.a}</Todo> : item.a}
                  {item === page.faq.at(-1) ? (
                    <>
                      {" "}
                      <Link href="/contact">Contact me</Link>.
                    </>
                  ) : null}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="more-title" className="border-t bg-bg-band">
          <div className="wrap flex flex-col gap-5 pt-16 pb-20">
            <h2 id="more-title" className="label text-muted">
              More Arrangements
            </h2>
            <ul className="flex flex-wrap gap-5">
              {others.map((o) => (
                <li key={o.slug} className="flex min-w-0 flex-[1_1_300px]">
                  <Link
                    href={`/music/arrangements/${o.slug}`}
                    className="card w-full flex-row items-center justify-between gap-3 text-text no-underline hover:border-border-strong hover:text-text hover:no-underline"
                  >
                    <span className="font-display text-[22px]">
                      {o.title} <span className="text-[16px] text-muted">· {o.artist}</span>
                    </span>
                    <span aria-hidden="true" className="text-ch2">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </PageTransition>
  );
}
