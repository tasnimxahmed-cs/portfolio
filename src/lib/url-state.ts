// Filter state kept in the URL query (DESIGN.md §9.8: "Filter state stays in
// the URL"), so a filtered view can be shared, bookmarked and restored. Read it
// with useSyncExternalStore(subscribeSearch, readSearch, () => ""): the
// prerendered page shows the unfiltered view and the URL applies on hydration.

const listeners = new Set<() => void>();

export function subscribeSearch(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export const readSearch = () => window.location.search;

/** Sets or clears query params (empty strings and lists clear) without a navigation. */
export function writeParams(update: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(update)) {
    const v = Array.isArray(value) ? value.join(",") : value;
    if (v) params.set(key, v);
    else params.delete(key);
  }
  const query = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  for (const onChange of listeners) onChange();
}
