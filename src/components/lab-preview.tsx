"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { describeRow, LOOP_BPM, LOOP_ROWS, STEPS } from "@/lib/loop-pattern";
import { isSoundOn, setSoundOn, subscribeSound } from "@/lib/sound-store";
import { cn } from "@/lib/utils";

const STEP_SECONDS = 60 / LOOP_BPM / 4; // sixteenth notes
const LOOKAHEAD_S = 0.12;
const TICK_MS = 25;

// Fetch the audio engine on hover or focus, so the first click starts sooner.
const warmAudio = () => void import("@/lib/audio");

export function LabPreview({ label, title, line }: { label: string; title: string; line: string }) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  async function start() {
    setSoundOn(true);
    const audio = await import("@/lib/audio");
    await Promise.all(LOOP_ROWS.map((row) => audio.load(row.sample)));

    const startAt = audio.now() + 0.05;
    let next = 0;
    let raf = 0;
    const timer = window.setInterval(() => {
      while (startAt + next * STEP_SECONDS < audio.now() + LOOKAHEAD_S) {
        const at = startAt + next * STEP_SECONDS;
        for (const row of LOOP_ROWS) if (row.steps[next % STEPS] === "1") void audio.play(row.sample, at);
        next++;
      }
    }, TICK_MS);
    const draw = () => {
      const elapsed = audio.now() - startAt;
      setStep(elapsed < 0 ? -1 : Math.floor(elapsed / STEP_SECONDS) % STEPS);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const unsubscribe = subscribeSound(() => {
      if (!isSoundOn()) stopRef.current();
    });
    stopRef.current = () => {
      window.clearInterval(timer);
      cancelAnimationFrame(raf);
      unsubscribe();
      audio.stopAll();
      setStep(-1);
      setPlaying(false);
      stopRef.current = () => {};
    };
    setPlaying(true);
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
          onClick={() => (playing ? stopRef.current() : void start())}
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
