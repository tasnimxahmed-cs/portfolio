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

  // DESIGN.md §4: the iframe must be exactly 152px tall, or Spotify switches to
  // its 80px compact player. So the border lives on the outer wrapper and the
  // inner box is exactly 152px, with nothing taking space from it.
  return (
    <div className="overflow-hidden rounded-[13px] border">
      <div ref={ref} className="relative h-[152px] overflow-hidden rounded-[12px] bg-surface-2">
        <p aria-hidden="true" className="label absolute inset-0 grid place-content-center text-center leading-[1.7] text-muted">
          Spotify Player
          <br />
          Loads Itself as You Scroll Near
        </p>
        {mounted && (
          <iframe
            src={embedUrl}
            title={`Spotify player: ${title}`}
            width="100%"
            height="152"
            // A light/dark mismatch with the page must never paint a white backdrop.
            style={{ colorScheme: "normal" }}
            className="absolute inset-x-0 top-0 block h-[152px] w-full border-0"
            allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        )}
      </div>
    </div>
  );
}
