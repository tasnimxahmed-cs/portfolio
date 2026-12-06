"use client";

import { setMotion, useMotion } from "@/lib/motion-store";

/** Footer "Motion: Full / Calm" toggle (DESIGN.md §9.1). */
export function MotionToggle() {
  const mode = useMotion();
  const full = mode === "full";
  return (
    <button
      type="button"
      aria-pressed={full}
      onClick={() => setMotion(full ? "calm" : "full")}
      className="inline-flex min-h-11 items-center rounded-full border border-border-strong px-3.5 text-text uppercase transition-colors duration-150 hover:border-text-2"
    >
      Motion: {full ? "Full" : "Calm"}
    </button>
  );
}
