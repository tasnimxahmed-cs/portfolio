import { ViewTransition } from "react";

/**
 * DESIGN.md §9.5 "channel switch": a 250 ms horizontal scanline wipe between
 * routes (CSS in globals.css). Wraps each page's <main>, since layouts persist
 * across navigations and never enter or exit. Unsupported browsers just swap.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="channel-switch" exit="channel-switch" default="none">
      {children}
    </ViewTransition>
  );
}
