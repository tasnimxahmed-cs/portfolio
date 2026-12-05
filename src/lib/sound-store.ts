import { useSyncExternalStore } from "react";

// Sound is off by default and only turns on after a click (DESIGN.md §6).
// The choice is remembered in localStorage and shared across tabs.
const KEY = "sound";
const listeners = new Set<() => void>();

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage can be unavailable (private mode); the in-memory listeners still update.
  }
  for (const listener of listeners) listener();
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Server snapshot is always "off", so the first paint never claims sound is on. */
export function useSound(): boolean {
  return useSyncExternalStore(subscribeSound, isSoundOn, () => false);
}
