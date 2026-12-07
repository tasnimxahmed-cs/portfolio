import { cn } from "@/lib/utils";

// Content values that start with "TODO:" are unfilled facts. In development and
// Vercel previews they render as a visible [TODO: …] placeholder so nothing is
// ever invented to fill the gap. In production they render nothing, or a muted
// "Details Coming Soon" where an empty slot would look broken.
// Server components only: VERCEL_ENV isn't exposed to the browser bundle.

const PREFIX = /^TODO:\s*/;

/** Placeholders show in `next dev` and on Vercel preview deployments, never in production. */
export const SHOW_TODOS = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export function isTodo(value: string | undefined): boolean {
  return value === undefined || PREFIX.test(value);
}

export function Todo({ children }: { children: string }) {
  if (!SHOW_TODOS) return null;
  return (
    <mark className="rounded-chip bg-ch2 px-1.5 font-mono text-[0.85em] text-on-ch2">
      [TODO: {children.replace(PREFIX, "")}]
    </mark>
  );
}

/** The production stand-in for a slot that would look broken empty. */
export function ComingSoon({ className }: { className?: string }) {
  return <span className={cn("label text-muted", className)}>Details Coming Soon</span>;
}

/** A TODO placeholder in previews; "Details Coming Soon" in production. */
export function TodoOrSoon({ children }: { children: string }) {
  return SHOW_TODOS ? <Todo>{children}</Todo> : <ComingSoon />;
}

/**
 * Renders the value, or a TODO placeholder when it is missing or marked TODO.
 * In production a missing value renders `fallback` (nothing by default).
 */
export function Fact({ value, missing, fallback = null }: { value: string | undefined; missing: string; fallback?: React.ReactNode }) {
  if (!isTodo(value)) return <>{value}</>;
  if (!SHOW_TODOS) return <>{fallback}</>;
  return <Todo>{value ?? missing}</Todo>;
}
