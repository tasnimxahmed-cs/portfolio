"use client";

import { useSyncExternalStore } from "react";

import { litPath, moonPhase } from "@/lib/moon";

const HOUR_MS = 3_600_000;
const noopSubscribe = () => () => {};
// The snapshot is the current hour, so it stays stable between renders. The
// server renders a neutral placeholder (null), so hydration never mismatches.
const currentHour = () => Math.floor(Date.now() / HOUR_MS);

/** Footer moon readout (DESIGN.md §4, §7): computed in the browser, no API. */
export function MoonReadout() {
  const hour = useSyncExternalStore(noopSubscribe, currentHour, () => null);
  const moon = hour === null ? null : moonPhase(new Date(hour * HOUR_MS));

  return (
    <div className="flex items-center gap-3.5">
      <svg
        width="52"
        height="52"
        viewBox="0 0 64 64"
        role="img"
        aria-label={moon ? `Tonight's moon: ${moon.name.toLowerCase()}, ${moon.percent} percent illuminated` : "Tonight's moon"}
        className="flex-none"
      >
        <circle cx="32" cy="32" r="26" fill="var(--color-moon-dark)" stroke="var(--color-border-strong)" />
        {moon && <path d={litPath(moon)} fill="var(--color-moon)" />}
      </svg>
      <p className="label min-w-[23ch] leading-[1.7] text-muted" aria-hidden="true">
        Tonight&apos;s Moon
        <br />
        <span className="text-text tabular-nums">{moon ? `${moon.name} · ${moon.percent}%` : "Reading the Sky…"}</span>
      </p>
    </div>
  );
}
