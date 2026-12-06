import { useSyncExternalStore } from "react";

import { MOTION_KEY, REDUCED_MOTION_QUERY } from "@/lib/motion-script";

// "Motion: Full" / "Motion: Calm" (DESIGN.md §9.1). The default follows
// prefers-reduced-motion; an explicit choice persists in localStorage. The
// current mode lives on <html data-motion>, which an inline script sets before
// first paint (see motion-script.ts), so CSS can gate effects without waiting for JS.
export type MotionMode = "full" | "calm";

const KEY = MOTION_KEY;
const QUERY = REDUCED_MOTION_QUERY;
const listeners = new Set<() => void>();

function systemMode(): MotionMode {
  return window.matchMedia(QUERY).matches ? "calm" : "full";
}

function stored(): MotionMode | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "full" || value === "calm" ? value : null;
  } catch {
    return null;
  }
}

function apply(mode: MotionMode) {
  document.documentElement.dataset.motion = mode;
  for (const listener of listeners) listener();
}

export function getMotion(): MotionMode {
  const current = document.documentElement.dataset.motion;
  return current === "calm" || current === "full" ? current : (stored() ?? systemMode());
}

/** True when effects should be off: Calm, or reduced motion with no explicit choice. */
export function isCalm(): boolean {
  return getMotion() === "calm";
}

export function setMotion(mode: MotionMode) {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    // Storage unavailable: the choice lasts for this page view.
  }
  apply(mode);
}

function onSystemChange() {
  if (!stored()) apply(systemMode());
}

function onStorage(e: StorageEvent) {
  if (e.key === KEY) apply(stored() ?? systemMode());
}

export function subscribeMotion(listener: () => void) {
  if (listeners.size === 0) {
    window.matchMedia(QUERY).addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.matchMedia(QUERY).removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    }
  };
}

/** Server snapshot is "full"; the client corrects it right after hydration. */
export function useMotion(): MotionMode {
  return useSyncExternalStore(subscribeMotion, getMotion, () => "full");
}
