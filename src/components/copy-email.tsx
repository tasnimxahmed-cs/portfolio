"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Footer email (DESIGN.md §9.8): a click copies the address and shows
 * "Copied ✓" in its place for 1.6 s; a small "Mail ↗" link opens mailto:.
 * If the clipboard is unavailable, the click opens mailto: instead.
 */
export function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-x-4", className)}>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${email}`}
        data-copied={copied || undefined}
        className="copy-email grid min-h-11 cursor-copy items-center text-left text-[20px] break-all text-ch1"
      >
        <span>{email}</span>
        <span aria-hidden="true">Copied ✓</span>
      </button>
      <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center gap-1 text-small text-text-2 hover:text-text">
        Mail <span aria-hidden="true" className="link-arrow">↗</span>
      </a>
      <span aria-live="polite" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </div>
  );
}
