import * as runtime from "react/jsx-runtime";

import { cn } from "@/lib/utils";

// Building blocks for case-study MDX (content/case-studies/*.mdx), styled per
// docs/design/CaseFullScore.dc.html. Velite compiles the MDX at build time;
// MDXContent runs that compiled function on the server during prerender.

function Section({
  n,
  label,
  title,
  channel = "ch1",
  children,
}: {
  n: string;
  label: string;
  title: string;
  channel?: "ch1" | "ch2";
  children: React.ReactNode;
}) {
  const id = `section-${n}`;
  return (
    <section aria-labelledby={id} className="flex flex-wrap gap-x-16 gap-y-6 pt-[72px] md:pt-[88px]">
      <p className={cn("label min-w-0 flex-[1_1_220px]", channel === "ch2" ? "text-ch2" : "text-ch1")}>
        {n} · {label}
      </p>
      <div className="flex min-w-0 flex-[3_1_620px] flex-col gap-[18px] text-[18px] leading-[1.65] text-text-2">
        <h2 id={id} data-decode="" className="mt-2 text-[34px] leading-[1.1] font-bold tracking-[-0.03em] text-text">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

function BoxGrid({ children }: { children: React.ReactNode }) {
  return <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">{children}</ul>;
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="rounded-readout border bg-surface px-5 py-[18px]">
      <h3 className="mb-1.5 font-display text-[20px] leading-tight font-semibold text-text">{title}</h3>
      <p className="text-[16px] leading-[1.6]">{children}</p>
    </li>
  );
}

/** A left-to-right flow of labelled nodes. `key` marks the step the section is about. */
function Flow({ label, steps, refund = false }: { label: string; steps: [string, string, string?][]; refund?: boolean }) {
  return (
    <ol aria-label={label} className="flex flex-wrap items-stretch gap-2.5">
      {steps.map(([name, what, mark], i) => (
        <li key={name} className="flex min-w-[150px] flex-[1_1_150px] items-stretch gap-2.5">
          <div
            className={cn(
              "flex-1 rounded-[14px] border border-border-strong bg-surface px-4 py-3.5",
              mark === "key" && "border-ch1",
              refund && "border-dashed",
            )}
          >
            <p className={cn("label", refund ? "text-ch2" : mark === "key" ? "text-ch1" : "text-muted")}>{name}</p>
            <p className="mt-1.5 text-small text-text">{what}</p>
          </div>
          {i < steps.length - 1 ? (
            <span aria-hidden="true" className={cn("self-center font-mono", refund ? "text-ch2" : "text-ch1")}>
              →
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

function CodePanel({ file, note, children }: { file: string; note: string; children: React.ReactNode }) {
  return (
    <figure className="theme-dark overflow-hidden rounded-readout border bg-scope">
      <figcaption className="label flex justify-between gap-3 border-b px-[18px] py-3 text-muted">
        <span className="normal-case">{file}</span>
        <span>{note}</span>
      </figcaption>
      {children}
    </figure>
  );
}

function Pre(props: React.ComponentProps<"pre">) {
  return (
    <pre
      {...props}
      tabIndex={0}
      className="overflow-x-auto px-5 py-[18px] font-mono text-[14px] leading-[1.7] text-[#d6e4df] focus-visible:outline-offset-[-2px]"
    />
  );
}

function Cuts({ items }: { items: [string, string][] }) {
  return (
    <dl className="flex flex-col border-b">
      {items.map(([what, why]) => (
        <div key={what} className="flex flex-wrap gap-x-6 gap-y-1 border-t py-4">
          <dt className="flex-[0_0_240px] font-semibold text-text">{what}</dt>
          <dd className="min-w-0 flex-[1_1_300px]">{why}</dd>
        </div>
      ))}
    </dl>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return <p className="border-l-2 border-ch2 pl-4 text-text">{children}</p>;
}

function Timeline({ items }: { items: [string, string][] }) {
  return (
    <ol className="ml-1.5 border-l border-border-strong">
      {items.map(([date, what], i) => (
        <li key={date} className="relative pb-[22px] pl-6">
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-1.5 -left-1.5 size-[11px] rounded-full",
              i === items.length - 1 ? "bg-ch1" : "bg-border-strong",
            )}
          />
          <p className="label text-ch1">{date}</p>
          <p className="mt-1 text-[17px] text-text">{what}</p>
        </li>
      ))}
    </ol>
  );
}

const components = { Section, BoxGrid, Box, Flow, CodePanel, Cuts, Callout, Timeline, pre: Pre };

export function MDXContent({ code }: { code: string }) {
  const Content = new Function(code)({ ...runtime }).default as React.ComponentType<{ components: typeof components }>;
  return <Content components={components} />;
}
