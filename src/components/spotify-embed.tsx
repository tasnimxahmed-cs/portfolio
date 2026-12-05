"use client";

import { useState } from "react";

import { setSoundOn } from "@/lib/sound-store";

/** Click-to-load Spotify player: no third-party code until the visitor asks for it. */
export function SpotifyEmbed({ title, subtitle, embedUrl }: { title: string; subtitle: string; embedUrl: string }) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <iframe
        src={embedUrl}
        title={`Spotify player: ${title}`}
        className="h-[152px] w-full rounded-readout border-0 bg-surface-2"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    );
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        aria-label={`Play ${title} on Spotify`}
        onClick={() => {
          setSoundOn(true);
          setLoaded(true);
        }}
        className="grid size-14 flex-none place-items-center rounded-full bg-ch2 transition-transform duration-150 ease-out hover:-translate-y-px active:scale-[0.96]"
      >
        <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 2l10 6-10 6z" fill="var(--color-on-ch2)" />
        </svg>
      </button>
      <div className="min-w-0">
        <p className="font-display text-[22px] leading-tight font-medium">{title}</p>
        <p className="mt-1 text-small text-muted">{subtitle}</p>
      </div>
    </div>
  );
}
