"use client";

import { useEffect, useRef, useState } from "react";

// Cloudflare Turnstile, rendered explicitly. The script loads only once the
// form is near the viewport (CSP allows challenges.cloudflare.com on /contact
// only). Inside a <form> the widget adds its own hidden
// "cf-turnstile-response" input, which the server action verifies.

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | undefined;

function loadTurnstile() {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile missing")));
    script.onerror = () => {
      loading = undefined;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.append(script);
  });
  return loading;
}

/** Pass the latest error state as `resetOn`, so every retry gets a fresh token (tokens are single-use). */
export function Turnstile({ siteKey, resetOn, email }: { siteKey: string; resetOn: unknown; email: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  // Blocked by an extension or offline: say so, and offer email instead.
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        loadTurnstile()
          .then((api) => {
            if (cancelled || widget.current) return;
            widget.current = api.render(el, {
              sitekey: siteKey,
              theme: "auto",
              size: "flexible",
              action: "contact",
              "error-callback": () => setFailed(true),
            });
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = undefined;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetOn && widget.current) window.turnstile?.reset(widget.current);
  }, [resetOn]);

  // Same size as the rendered widget (flexible: 300px+ wide, 65px tall), so nothing shifts.
  return (
    <div className="min-h-[65px] w-full max-w-[400px] flex-1 sm:min-w-[300px]">
      <div ref={slot} data-turnstile hidden={failed} />
      {failed ? (
        <p role="alert" className="text-small text-error">
          The bot check couldn’t load. Email me at <a href={`mailto:${email}`}>{email}</a> instead.
        </p>
      ) : null}
    </div>
  );
}
