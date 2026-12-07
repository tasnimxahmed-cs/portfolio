"use client";

import { useDeferredValue, useSyncExternalStore } from "react";

import { MotionScope, ReflowList } from "@/components/reflow";
import { readSearch, subscribeSearch, writeParams } from "@/lib/url-state";
import { cn } from "@/lib/utils";

// Client-side search, filters and sort over the server-rendered cards. Every
// filter works on whatever metadata exists; unfilled (TODO) facts never match.
// Each option shows how many arrangements it matches, and an option that
// matches none is disabled, so no single click leads to an empty list. With
// `hideEmptyFilters` (production), a group whose options all match none is
// left out, and with no groups left the sidebar and search go too.

export interface CatalogItem {
  slug: string;
  order: number;
  title: string;
  artist: string;
  voicing: string;
  difficulty: string;
  solo: boolean;
  vpPart: boolean;
  learningTracks: boolean;
  price: number | undefined;
  node: React.ReactNode;
}

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];
const FEATURES = [
  { id: "solo", label: "Has a Solo" },
  { id: "vpPart", label: "Written VP Part" },
  { id: "learningTracks", label: "Learning Tracks Included" },
] as const;
type Feature = (typeof FEATURES)[number]["id"];
type Sort = "newest" | "title" | "price";

const toggle = <T,>(set: T[], value: T) => (set.includes(value) ? set.filter((v) => v !== value) : [...set, value]);

export function Catalog({ items, hideEmptyFilters = false }: { items: CatalogItem[]; hideEmptyFilters?: boolean }) {
  // Search, filters and sort live in the URL (?q=…&difficulty=…&features=…&sort=…).
  const search = useSyncExternalStore(subscribeSearch, readSearch, () => "");
  const params = new URLSearchParams(search);
  const list = (key: string) => params.get(key)?.split(",").filter(Boolean) ?? [];
  const query = params.get("q") ?? "";
  const voicings = list("voicing");
  const levels = list("difficulty").filter((d) => DIFFICULTIES.includes(d));
  const features = list("features").filter((f): f is Feature => FEATURES.some((x) => x.id === f));
  const sortParam = params.get("sort");
  const sort: Sort = sortParam === "title" || sortParam === "price" ? sortParam : "newest";
  const q = useDeferredValue(query.trim().toLowerCase());

  // Voicing only appears once the catalog has more than one (docs/content.md).
  const allVoicings = [...new Set(items.map((i) => i.voicing))];
  // Sorting by price means nothing until there are prices (all Coming Soon now).
  const hasPrices = items.some((i) => i.price !== undefined);

  const shown = items
    .filter(
      (i) =>
        (!q || `${i.title} ${i.artist}`.toLowerCase().includes(q)) &&
        (!voicings.length || voicings.includes(i.voicing)) &&
        (!levels.length || levels.includes(i.difficulty)) &&
        features.every((f) => i[f]),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : sort === "price"
          ? (a.price ?? Infinity) - (b.price ?? Infinity) || a.order - b.order
          : a.order - b.order,
    );

  const groups = [
    allVoicings.length > 1 && {
      legend: "Voicing",
      options: allVoicings.map((v) => ({ id: v, label: v, count: items.filter((i) => i.voicing === v).length })),
      checked: voicings,
      onToggle: (v: string) => writeParams({ voicing: toggle(voicings, v) }),
    },
    {
      legend: "Difficulty",
      options: DIFFICULTIES.map((d) => ({ id: d, label: d, count: items.filter((i) => i.difficulty === d).length })),
      checked: levels,
      onToggle: (v: string) => writeParams({ difficulty: toggle(levels, v) }),
    },
    {
      legend: "Features",
      options: FEATURES.map((f) => ({ ...f, count: items.filter((i) => i[f.id]).length })),
      checked: features,
      onToggle: (v: string) => writeParams({ features: toggle(features, v as Feature) }),
    },
  ]
    .filter((g) => g !== false)
    .filter((g) => !hideEmptyFilters || g.options.some((o) => o.count > 0));
  const showSidebar = groups.length > 0;

  const filtered = Boolean(q || voicings.length || levels.length || features.length);
  const reset = () => writeParams({ q: undefined, voicing: undefined, difficulty: undefined, features: undefined });

  return (
    <MotionScope>
    <section aria-label="Catalog" className="wrap flex flex-wrap items-start gap-8 pb-[72px] md:pb-[88px]">
      {showSidebar ? (
        <aside aria-label="Filters" className="flex min-w-0 flex-[1_1_220px] flex-col gap-7">
          <div className="flex flex-col gap-2">
            <label htmlFor="catalog-search" className="label text-muted">
              Search
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => writeParams({ q: e.target.value })}
              placeholder="Song or artist…"
              autoComplete="off"
              className="min-h-12 rounded-[12px] border border-border-strong bg-surface px-3.5 text-[16px] text-text placeholder:text-muted"
            />
          </div>
          {groups.map((g) => (
            <Checks key={g.legend} legend={g.legend} options={g.options} checked={g.checked} onToggle={g.onToggle} />
          ))}
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-[4_1_640px] flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="label text-muted">
            {shown.length} {shown.length === 1 ? "Arrangement" : "Arrangements"}
          </p>
          <label className="label flex items-center gap-2.5 text-muted">
            Sort
            <select
              value={sort}
              onChange={(e) => writeParams({ sort: e.target.value === "newest" ? undefined : e.target.value })}
              className="min-h-11 rounded-[10px] border border-border-strong bg-surface px-3 font-sans text-small tracking-normal text-text normal-case"
            >
              <option value="newest">Newest</option>
              <option value="title">Title A–Z</option>
              {hasPrices ? <option value="price">Price</option> : null}
            </select>
          </label>
        </div>
        {shown.length ? (
          <ReflowList items={shown.map((i) => ({ id: i.slug, node: i.node }))} className="relative flex flex-col gap-5" />
        ) : (
          <div className="card items-start">
            <p className="text-text-2">No arrangements match these filters.</p>
            {filtered ? (
              <button type="button" onClick={reset} className="inline-flex min-h-11 items-center font-semibold text-ch2 hover:underline">
                Clear Filters
              </button>
            ) : null}
          </div>
        )}
      </div>
    </section>
    </MotionScope>
  );
}

function Checks({
  legend,
  options,
  checked,
  onToggle,
}: {
  legend: string;
  options: { id: string; label: string; count: number }[];
  checked: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="label mb-1.5 text-muted">{legend}</legend>
      {options.map((o) => {
        const on = checked.includes(o.id);
        // Never disable a checked box, or it couldn't be unchecked.
        const empty = o.count === 0 && !on;
        return (
          <label
            key={o.id}
            className={cn(
              "flex min-h-11 items-center gap-2.5 text-small text-text-2",
              empty ? "cursor-not-allowed text-muted" : "cursor-pointer",
            )}
          >
            <input
              type="checkbox"
              checked={on}
              disabled={empty}
              onChange={() => onToggle(o.id)}
              className="size-[18px] accent-ch2 disabled:opacity-50"
            />
            {o.label}
            <span className="font-mono text-[13px] text-muted tabular-nums">({o.count})</span>
          </label>
        );
      })}
    </fieldset>
  );
}
