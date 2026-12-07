import { ViewTransition } from "react";

/**
 * DESIGN.md §9.6 route transitions: the old page fades out, then the new one
 * fades in (CSS in globals.css). Wraps each page's <main>, since layouts
 * persist across navigations and never enter or exit. Unsupported browsers
 * just swap.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}

/**
 * A title that morphs into the matching title on the next page (DESIGN.md §9.6
 * shared element). Both ends use the same `name`; `default="none"` keeps it
 * still during unrelated transitions.
 */
export function SharedTitle({ name, children }: { name: string | undefined; children: React.ReactNode }) {
  if (!name) return children;
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
