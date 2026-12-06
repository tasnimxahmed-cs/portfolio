"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Spotify player that mounts itself when the card comes within 800px of the
 * viewport (DESIGN.md §4 Latest Release): no third-party code on first paint,
 * no extra click. A same-size skeleton holds the space, so nothing shifts.
 */
export function SpotifyEmbed({ title, embedUrl }: { title: string; embedUrl: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-[152px] overflow-hidden rounded-[12px] border bg-surface-2">
      <p aria-hidden="true" className="label absolute inset-0 grid place-content-center text-center leading-[1.7] text-muted">
        Spotify Player
        <br />
        Loads Itself as You Scroll Near
      </p>
      {mounted && (
        <iframe
          src={embedUrl}
          title={`Spotify player: ${title}`}
          className="absolute inset-0 size-full border-0"
          allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      )}
    </div>
  );
}
