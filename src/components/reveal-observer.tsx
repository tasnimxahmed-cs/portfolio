"use client";

import { useEffect } from "react";

const STAGGER_MS = 60;

/** Reveals `.reveal` elements as they scroll into view (DESIGN.md §5). Renders nothing. */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    const pending = [...document.querySelectorAll<HTMLElement>(".reveal")].filter((el) => {
      // Already on screen at hydration: show it as-is, never hide it.
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("is-revealed");
        return false;
      }
      return true;
    });
    root.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        entering
          .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
          .forEach((el, i) => {
            el.style.setProperty("--reveal-delay", `${i * STAGGER_MS}ms`);
            el.classList.add("is-revealed");
            observer.unobserve(el);
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    pending.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
