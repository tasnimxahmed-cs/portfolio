"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { SampleName } from "@/lib/audio";
import { setSoundOn } from "@/lib/sound-store";

// Fetch the audio engine on hover or focus, so the first click plays sooner.
const warmAudio = () => void import("@/lib/audio");

/** Plays the hero sample and re-runs the trace draw in sync with playback. */
export function TapToHear({ sample, durationMs }: { sample: SampleName; durationMs: number }) {
  const [error, setError] = useState(false);

  async function onClick() {
    setSoundOn(true);
    try {
      const audio = await import("@/lib/audio");
      await audio.play(sample);
      setError(false);
      const trace = document.getElementById("scope-ch1");
      if (trace && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        trace.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
          duration: durationMs,
          easing: "linear",
        });
      }
    } catch {
      setError(true);
    }
  }

  return (
    <Button
      variant="quiet"
      onPointerEnter={warmAudio}
      onFocus={warmAudio}
      onClick={onClick} className="-my-3.5" aria-describedby={error ? "tap-error" : undefined}>
      <span aria-hidden="true">▶</span> Tap to Hear
      {error && (
        <span id="tap-error" className="sr-only">
          The sample could not load. Try again.
        </span>
      )}
    </Button>
  );
}
