import { useSyncExternalStore } from "react";

// Sound is off by default and only turns on after a click (DESIGN.md §6).
// The choice is remembered in localStorage and shared across tabs. The value
// is cached in memory, with a single shared `storage` listener.
const KEY = "sound";
const listeners = new Set<() => void>();
let cached: boolean | undefined;

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY) return;
  cached = read();
  emit();
}

export function isSoundOn(): boolean {
  cached ??= read();
  return cached;
}

export function setSoundOn(on: boolean) {
  cached = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage can be unavailable (private mode); the in-memory value still updates.
  }
  emit();
}

export function subscribeSound(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Server snapshot is always "off", so the first paint never claims sound is on. */
export function useSound(): boolean {
  return useSyncExternalStore(subscribeSound, isSoundOn, () => false);
}
