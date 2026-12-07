import * as runtime from "react/jsx-runtime";

import { CaseFigure } from "@/components/case-figure";
import { isShotName } from "@/lib/case-shots";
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
      <p className={cn("section-num label min-w-0 flex-[1_1_220px]", channel === "ch2" ? "text-ch2" : "text-ch1")}>
        {n} · {label}
      </p>
      <div className="flex min-w-0 flex-[3_1_620px] flex-col gap-[18px] text-[18px] leading-[1.65] text-text-2">
        <h2 id={id} className="mt-2 text-[34px] leading-[1.1] font-bold tracking-[-0.03em] text-text">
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

function Box({ title, shot, children }: { title: string; shot?: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-4 rounded-readout border bg-surface px-5 py-[18px]">
      <div>
        <h3 className="mb-1.5 font-display text-[20px] leading-tight font-semibold text-text">{title}</h3>
        <p className="text-[16px] leading-[1.6]">{children}</p>
      </div>
      {shot ? <Shot name={shot} size="card" /> : null}
    </li>
  );
}

// Laid-out widths for next/image `sizes`: the section column is about 820px wide.
const SHOT_SIZES = {
  full: "(min-width: 1200px) 820px, (min-width: 768px) 68vw, 100vw",
  narrow: "(min-width: 768px) 440px, 100vw",
  side: "(min-width: 768px) 240px, 70vw",
  card: "(min-width: 768px) 260px, 90vw",
} as const;

/** A case study screenshot by name (src/lib/case-shots.ts). */
function Shot({ name, size = "full" }: { name: string; size?: keyof typeof SHOT_SIZES }) {
  if (!isShotName(name)) throw new Error(`Unknown case study shot: ${name}`);
  return (
    <CaseFigure
      name={name}
      sizes={SHOT_SIZES[size]}
      className={cn(size === "narrow" && "max-w-[440px]", size === "side" && "max-md:mx-auto max-md:max-w-[300px]")}
    />
  );
}

/** Content with a screenshot beside it from 768px (below it on phones). */
function Beside({ shot, children }: { shot: string; children: React.ReactNode }) {
  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_240px]">
      {children}
      <Shot name={shot} size="side" />
    </div>
  );
}

/** Renders `backticked` spans of a plain string as inline code. */
function inlineCode(text: string) {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="font-mono text-[0.92em]">{part}</code> : part));
}

/**
 * A flow of labelled nodes, read left to right and top to bottom: a grid of
 * `cols` columns from 768px (arrows between neighbours in a row), one column
 * with down arrows below that. `key` marks the step the section is about.
 */
function Flow({ label, steps, refund = false }: { label: string; steps: [string, string, string?][]; refund?: boolean }) {
  return (
    <ol
      aria-label={label}
      className={cn("flow", refund && "flow-refund")}
      style={{ "--cols": refund ? steps.length : Math.min(3, steps.length) } as React.CSSProperties}
    >
      {steps.map(([name, what, mark]) => (
        <li
          key={name}
          className={cn(
            "flow-step rounded-[14px] border border-border-strong bg-surface px-4 py-3.5",
            mark === "key" && "border-ch1",
            refund && "border-dashed",
          )}
        >
          <p className={cn("label", refund ? "text-ch2" : mark === "key" ? "text-ch1" : "text-muted")}>{name}</p>
          <p className="mt-1.5 text-small text-text">{inlineCode(what)}</p>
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

/** Short points with a bold lead-in. */
function Points({ items }: { items: [string, string][] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map(([lead, text]) => (
        <li key={lead} className="border-l-2 border-border-strong pl-4">
          <strong className="font-semibold text-text">{lead}:</strong> {text}
        </li>
      ))}
    </ul>
  );
}

function List(props: React.ComponentProps<"ul">) {
  return <ul {...props} className="flex list-disc flex-col gap-2 pl-5" />;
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

const components = { Section, BoxGrid, Box, Shot, Beside, Flow, CodePanel, Points, Cuts, Callout, Timeline, pre: Pre, ul: List };

export function MDXContent({ code }: { code: string }) {
  const Content = new Function(code)({ ...runtime }).default as React.ComponentType<{ components: typeof components }>;
  return <Content components={components} />;
}
