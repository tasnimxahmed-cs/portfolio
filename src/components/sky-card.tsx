"use client";

import { useSyncExternalStore } from "react";

import { litPath, moonPhase } from "@/lib/moon";

const HOUR_MS = 3_600_000;
const noopSubscribe = () => () => {};
// Snapshot is the current hour, so it stays stable between renders. The server
// renders a neutral placeholder (null), so hydration never mismatches.
const currentHour = () => Math.floor(Date.now() / HOUR_MS);

export function SkyCard() {
  const hour = useSyncExternalStore(noopSubscribe, currentHour, () => null);
  const moon = hour === null ? null : moonPhase(new Date(hour * HOUR_MS));

  return (
    <div className="theme-dark flex min-w-0 flex-[2_1_260px] flex-col gap-4 rounded-readout border bg-scope p-5">
      <div className="label flex justify-between gap-2 text-muted">
        <h3 className="font-mono">Sky Over NYC</h3>
        <span className="text-ch1">● Live</span>
      </div>
      <div className="flex items-center gap-[18px]">
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          role="img"
          aria-label={moon ? `Moon tonight: ${moon.name.toLowerCase()}, ${moon.percent} percent illuminated` : "Moon phase loading"}
          className="flex-none"
        >
          <circle cx="32" cy="32" r="26" fill="var(--color-moon-dark)" stroke="var(--color-border-strong)" />
          {moon && <path d={litPath(moon)} fill="var(--color-moon)" />}
        </svg>
        <div aria-live="polite">
          <p className="font-display text-[20px] leading-tight font-semibold text-text">{moon?.name ?? "Moon Phase"}</p>
          <p className="label mt-1.5 text-muted">{moon ? `${moon.percent}% Illuminated` : "Reading the Sky"}</p>
        </div>
      </div>
      <p className="text-[13px] leading-normal text-muted">
        Moon phase computed in your browser from the date. No API, no tracking.
      </p>
    </div>
  );
}
