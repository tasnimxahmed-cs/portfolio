"use client";

import { useSyncExternalStore } from "react";

import { FilterPill, MotionScope, ReflowList } from "@/components/reflow";
import { cn } from "@/lib/utils";

export type Category = "full-stack" | "data" | "audio";

const FILTERS: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "full-stack", label: "Full-Stack" },
  { id: "data", label: "Data and Finance" },
  { id: "audio", label: "Audio and C++" },
];

type Filter = Category | "all";

// The filter lives in the URL (?filter=audio), so a filtered view can be
// shared or bookmarked. The prerendered page shows All; the URL's filter
// applies right after hydration.
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function readFilter(): Filter {
  const value = new URLSearchParams(window.location.search).get("filter");
  return FILTERS.find((f) => f.id === value)?.id ?? "all";
}

function setFilter(filter: Filter) {
  const params = new URLSearchParams(window.location.search);
  if (filter === "all") params.delete("filter");
  else params.set("filter", filter);
  const query = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  for (const onChange of listeners) onChange();
}

// The active background is a separate pill that slides between options (FilterPill).
const segmentClass = cn(
  "relative isolate inline-flex min-h-11 items-center rounded-full border border-border-strong px-[18px] text-small font-semibold text-text",
  "transition-[color,border-color,scale] duration-150 ease-out hover:border-text focus-visible:border-text active:scale-[0.97] active:duration-100",
  // The label darkens as the sliding pill arrives under it, not before.
  "aria-pressed:border-ch1 aria-pressed:text-on-ch1 aria-pressed:delay-100",
);

/**
 * Header filters plus the card grid. Cards are rendered on the server and
 * passed in; filtering only chooses which to show, so nothing refetches.
 */
export function WorkBrowser({
  intro,
  cards,
}: {
  intro: React.ReactNode;
  cards: { id: string; categories: Category[]; node: React.ReactNode }[];
}) {
  const filter = useSyncExternalStore(subscribe, readFilter, () => "all" as const);
  const shown = filter === "all" ? cards : cards.filter((c) => c.categories.includes(filter));
  return (
    <MotionScope>
      <section className="wrap flex flex-wrap items-end justify-between gap-6 pt-14 pb-10 md:pt-20">
        {intro}
        <div role="group" aria-label="Filter Projects" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={segmentClass}
            >
              {filter === f.id && <FilterPill id="work-filter-pill" />}
              {f.label}
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="work-title" className="wrap pb-[72px] md:pb-[104px]">
        <p aria-live="polite" className="label mb-5 text-muted">
          {shown.length} {shown.length === 1 ? "Project" : "Projects"}
        </p>
        <ReflowList
          items={shown}
          className="relative grid grid-cols-[repeat(auto-fill,minmax(min(100%,520px),1fr))] gap-6"
          itemClassName="flex"
        />
      </section>
    </MotionScope>
  );
}
