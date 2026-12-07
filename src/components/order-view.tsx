import Link from "next/link";

import { PageTransition } from "@/components/page-transition";
import { ComingSoon, Fact, isTodo, SHOW_TODOS, Todo } from "@/components/todo";
import { buttonVariants } from "@/components/ui/button";
import { orderAck } from "@/lib/waves";

// The order page (docs/design/Order.dc.html). Commerce isn't wired up yet
// (docs/commerce.md), so every action here is disabled and nothing downloads.
// The real /orders/[token] will pass a live order into this same view.

export interface OrderViewModel {
  title: string;
  artist: string;
  arranger: string;
  files: { name: string; format: string }[];
  orderNumber: string;
  date: string;
  maskedEmail: string;
  total: string;
  license: string;
  licensee: string;
}

const disabledButton = "disabled:cursor-not-allowed disabled:opacity-50";

export function OrderView({
  order,
  demo = false,
}: {
  order: OrderViewModel;
  demo?: boolean;
}) {
  return (
    <PageTransition>
      <main id="main">
        <section className="wrap flex flex-col gap-4 pt-14 pb-10 md:pt-[72px]">
          <svg
            viewBox="0 0 600 60"
            className="h-[60px] w-[min(100%,600px)]"
            aria-hidden="true"
          >
            <path
              d={orderAck}
              fill="none"
              strokeWidth="2"
              className="stroke-ch2"
            />
          </svg>
          <p className="label text-ch2">● Order Confirmed</p>
          <h1 className="font-display text-[clamp(40px,6vw,68px)] leading-[0.95] font-bold tracking-[-0.04em]">
            You&apos;re All Set.
          </h1>
          <p className="max-w-[640px] text-[19px] leading-[1.55] text-text-2">
            Your files are below, and the same link is in your email. Bookmark
            this page to download again any time.
          </p>
          {demo ? (
            <p
              role="note"
              className="label self-start rounded-chip border border-dashed border-border-strong px-3 py-2 text-muted"
            >
              Demo Order · Nothing Here Downloads Yet
            </p>
          ) : null}
        </section>

        <section className="wrap flex flex-wrap items-start gap-6 pb-[72px] md:pb-24">
          <div className="flex min-w-0 flex-[3_1_600px] flex-col gap-6">
            <section aria-labelledby="package-title" className="card gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                <div>
                  <h2
                    id="package-title"
                    className="font-display text-[26px] leading-tight font-semibold"
                  >
                    {order.title} · Full Package
                  </h2>
                  <p className="mt-1 text-small text-muted">
                    {order.artist} · Arranged by {order.arranger}
                  </p>
                </div>
                <button
                  type="button"
                  disabled
                  className={buttonVariants(
                    { variant: "ch2" },
                    `min-h-12 px-[22px] ${disabledButton}`,
                  )}
                >
                  Download All (ZIP)
                </button>
              </div>
              <ul>
                {order.files.map((f) => (
                  <li
                    key={f.name}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t py-3.5"
                  >
                    <span className="min-w-0 flex-[1_1_240px]">{f.name}</span>
                    <span className="chip">{f.format}</span>
                    <button
                      type="button"
                      disabled
                      aria-label={`Download ${f.name}`}
                      className={buttonVariants(
                        { variant: "secondary" },
                        `border-ch2 text-ch2 ${disabledButton}`,
                      )}
                    >
                      Download
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="license-title" className="card gap-2.5">
              <h2 id="license-title" className="label text-muted">
                Your License
              </h2>
              {SHOW_TODOS || !(isTodo(order.license) || isTodo(order.licensee)) ? (
                <p className="text-text-2">
                  <Fact value={order.license} missing="license summary" />{" "}
                  Licensed to{" "}
                  <strong className="text-text">
                    <Fact value={order.licensee} missing="group name" />
                  </strong>
                  .
                </p>
              ) : (
                <ComingSoon />
              )}
              <Link
                href="/licenses"
                className="inline-flex min-h-11 items-center self-start text-small text-ch2 decoration-ch2 hover:text-ch2"
              >
                Read the Full License&nbsp;<span aria-hidden="true">→</span>
              </Link>
            </section>
          </div>

          <aside
            aria-label="Order"
            className="flex min-w-0 flex-[2_1_320px] flex-col gap-6"
          >
            <section aria-labelledby="details-title" className="card gap-3">
              <h2 id="details-title" className="label text-muted">
                Order Details
              </h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-small">
                <dt className="text-muted">Order</dt>
                <dd className="font-mono">
                  <Fact value={order.orderNumber} missing="order number" fallback="—" />
                </dd>
                <dt className="text-muted">Date</dt>
                <dd>
                  <Fact value={order.date} missing="order date" fallback="—" />
                </dd>
                <dt className="text-muted">Email</dt>
                <dd>{order.maskedEmail}</dd>
                <dt className="text-muted">Total</dt>
                <dd>
                  <Fact value={order.total} missing="total" fallback="—" />
                </dd>
              </dl>
              <span
                aria-disabled="true"
                className="inline-flex min-h-11 items-center self-start text-small text-muted"
              >
                View Stripe Receipt&nbsp;<span aria-hidden="true">↗</span>
              </span>
            </section>
            <section aria-labelledby="lost-title" className="card gap-2.5">
              <h2 id="lost-title" className="label text-muted">
                Lost Your Link?
              </h2>
              <p className="text-small text-text-2">
                Enter the email you bought with and I&apos;ll resend it.
              </p>
              <form
                className="flex flex-col gap-2"
                aria-describedby={demo ? "lost-demo" : undefined}
              >
                <label htmlFor="resend-email" className="label mt-1 text-muted">
                  Email
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="resend-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    disabled={demo}
                    className="min-h-11 min-w-0 flex-[1_1_180px] rounded-[12px] border border-border-strong bg-bg px-3.5 text-[16px] text-text disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled
                    className={buttonVariants(
                      { variant: "secondary" },
                      `border-ch2 text-ch2 ${disabledButton}`,
                    )}
                  >
                    Resend
                  </button>
                </div>
                {demo ? (
                  <p id="lost-demo" className="text-[14px] text-muted">
                    <Todo>resend wires up with commerce</Todo>
                  </p>
                ) : null}
              </form>
            </section>
            {/* Design reference for the webhook gap; the real page shows it only while processing. */}
            {demo ? (
              <section
                aria-labelledby="processing-title"
                className="theme-dark flex flex-col gap-2 rounded-readout border border-dashed border-border-strong bg-scope p-5"
              >
                <p className="label text-muted">Alternate State · Processing</p>
                <h2
                  id="processing-title"
                  className="font-display text-[18px] font-semibold text-text"
                >
                  Finishing Your Order…
                </h2>
                <p className="text-[14px] text-muted">
                  Shown for the few seconds between payment and the webhook. The
                  page checks again on its own.
                </p>
              </section>
            ) : null}
          </aside>
        </section>
      </main>
    </PageTransition>
  );
}
