"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { describeRow, LOOP_BPM, LOOP_ROWS } from "@/lib/loop-pattern";
import { activeLoop, startLoop, stopLoop, useLoopPlaying } from "@/lib/scheduler";
import { cn } from "@/lib/utils";

const LOOP_ID = "lab";

// Fetch the audio engine on hover or focus, so the first click starts sooner.
const warmAudio = () => void import("@/lib/audio");

export function LabPreview({ label, title, line }: { label: string; title: string; line: string }) {
  const playing = useLoopPlaying(LOOP_ID);
  const [step, setStep] = useState(-1);

  // Leaving the page stops this loop (but never someone else's).
  useEffect(
    () => () => {
      if (activeLoop() === LOOP_ID) stopLoop();
    },
    [],
  );

  async function start() {
    const audio = await import("@/lib/audio");
    await startLoop(LOOP_ID, audio, { rows: LOOP_ROWS, bpm: LOOP_BPM, onStep: setStep });
  }

  return (
    <div className="wrap flex flex-col gap-6 py-18 md:py-22">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2.5 text-muted">{label}</p>
          <h2 id="lab-title" className="text-h2">
            {title}
          </h2>
          <p className="mt-3 max-w-[560px] text-text-2">{line}</p>
        </div>
        <Button
          variant="ch2"
          onPointerEnter={warmAudio}
          onFocus={warmAudio}
          onClick={() => (playing ? stopLoop() : void start())}
        >
          <span aria-hidden="true">{playing ? "■" : "▶"}</span> {playing ? "Stop" : "Play Loop"}
        </Button>
      </div>

      <div tabIndex={0} role="region" aria-label="Loop Pattern" className="reveal card gap-2.5 overflow-x-auto p-6">
        <div role="img" aria-label={`Loop pattern at ${LOOP_BPM} BPM: ${LOOP_ROWS.map(describeRow).join("; ")}.`} className="flex flex-col gap-2.5">
          {LOOP_ROWS.map((row) => (
            <div key={row.name} className="flex min-w-[640px] items-center gap-1.5" aria-hidden="true">
              <span className="label w-28 flex-none text-muted">{row.name}</span>
              {[...row.steps].map((cell, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-[30px] flex-1 rounded-chip transition-[outline-color] duration-75",
                    cell === "1" ? "bg-ch2" : i % 4 === 0 ? "bg-border" : "bg-surface-2",
                    "outline-2 -outline-offset-2 outline-transparent",
                    i === step && "outline-text",
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
