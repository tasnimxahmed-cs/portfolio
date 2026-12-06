"use client";

import { useEffect, useRef, useState } from "react";

import type { SampleName } from "@/lib/audio";
import { LOOP_BPM, LOOP_ROWS } from "@/lib/loop-pattern";
import { isCalm, useMotion } from "@/lib/motion-store";
import { activeLoop, startLoop, stopLoop, useLoopPlaying } from "@/lib/scheduler";
import { setSoundOn } from "@/lib/sound-store";
import { cn } from "@/lib/utils";

const LOOP_ID = "hero";
const FLASH_MS = 160;

const PADS = [
  { sample: "kick", label: "CH1 Kick", dot: true, key: "K", tone: "border-ch1 text-ch1" },
  { sample: "k-snare", label: "CH2 Snare", dot: true, key: "S", tone: "border-ch2 text-ch2" },
  { sample: "hi-hat", label: "Hi-Hat", dot: false, key: "H", tone: "border-border-strong text-text" },
] as const satisfies readonly { sample: SampleName; label: string; dot: boolean; key: string; tone: string }[];

type Audio = typeof import("@/lib/audio");

// Fetch the audio engine on hover or focus, so the first press plays sooner.
const warmAudio = () => void import("@/lib/audio");

/** Space belongs to a focused control (it presses it); the scope itself passes it on. */
function keyBelongsToFocus(key: string, root: HTMLElement) {
  const el = document.activeElement as HTMLElement | null;
  if (!el || el === root) return false;
  return key === " " && el.matches("button, a, summary, [role='button']");
}

interface Probe {
  x: number;
  ms: number;
  value: number;
}

/**
 * The playable layer of the hero scope (DESIGN.md §9.2): pads, Play Beat,
 * keyboard shortcuts, the pointer probe and the live canvas. The static SVG
 * passed as children stays the first paint and the idle state.
 */
export function ScopeLive({
  ch1Points,
  windowMs,
  children,
}: {
  ch1Points: number[];
  windowMs: number;
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasMounted = useRef(false);
  const stopCanvas = useRef<(() => void) | undefined>(undefined);
  const calm = useMotion() === "calm";
  const [flash, setFlash] = useState<SampleName | null>(null);
  const [probe, setProbe] = useState<Probe | null>(null);
  const [error, setError] = useState(false);
  const playing = useLoopPlaying(LOOP_ID);

  async function engine(): Promise<Audio> {
    setSoundOn(true);
    const audio = await import("@/lib/audio");
    if (!canvasMounted.current && !isCalm() && canvasRef.current && rootRef.current) {
      canvasMounted.current = true;
      const { mountScopeCanvas } = await import("@/lib/scope-canvas");
      stopCanvas.current = mountScopeCanvas(canvasRef.current, rootRef.current, audio);
    }
    return audio;
  }

  async function playPad(sample: SampleName) {
    setFlash(sample);
    window.setTimeout(() => setFlash((current) => (current === sample ? null : current)), FLASH_MS);
    try {
      const audio = await engine();
      await audio.play(sample);
      setError(false);
    } catch {
      setError(true);
    }
  }

  async function toggleBeat() {
    if (playing) return stopLoop();
    try {
      const audio = await engine();
      await startLoop(LOOP_ID, audio, { rows: LOOP_ROWS, bpm: LOOP_BPM });
      setError(false);
    } catch {
      setError(true);
    }
  }

  // Keep the latest handlers for the window listener without re-subscribing.
  const actions = useRef({ playPad, toggleBeat });
  useEffect(() => {
    actions.current = { playPad, toggleBeat };
  });

  // Calm (or leaving the page) stops the live canvas; the static SVG remains.
  useEffect(() => {
    if (!calm) return;
    stopCanvas.current?.();
    stopCanvas.current = undefined;
    canvasMounted.current = false;
  }, [calm]);
  useEffect(() => () => stopCanvas.current?.(), []);

  // Shortcuts work only while focus is inside the scope (a pad, Play Beat, or
  // the scope after a click), so they never take Space or letters from the
  // rest of the page (WCAG 2.1.4).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (!root.contains(document.activeElement) || keyBelongsToFocus(e.key, root)) return;
      const key = e.key.toUpperCase();
      const pad = PADS.find((p) => p.key === key);
      if (pad) {
        e.preventDefault();
        void actions.current.playPad(pad.sample);
      } else if (e.key === " ") {
        e.preventDefault();
        void actions.current.toggleBeat();
      }
    };
    root.addEventListener("keydown", onKey);
    return () => root.removeEventListener("keydown", onKey);
  }, []);

  // Leaving the page stops the hero loop (but never the Lab's).
  useEffect(
    () => () => {
      if (activeLoop() === LOOP_ID) stopLoop();
    },
    [],
  );

  function probeAt(clientX: number) {
    const rect = rootRef.current!.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const index = Math.round(x * (ch1Points.length - 1));
    setProbe({ x, ms: Math.round(x * windowMs), value: ch1Points[index] });
  }

  return (
    <div
      ref={rootRef}
      // Focusable by click (not by Tab), so the keyboard shortcuts work after clicking the scope.
      tabIndex={-1}
      className="scope-root theme-dark relative border-y border-scope-edge bg-scope outline-none"
      onPointerMove={(e) => e.pointerType !== "touch" && probeAt(e.clientX)}
      onPointerLeave={(e) => e.pointerType !== "touch" && setProbe(null)}
      onPointerDown={(e) => {
        if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("button")) probeAt(e.clientX);
      }}
    >
      {children}
      <canvas ref={canvasRef} aria-hidden="true" className="scope-live-canvas pointer-events-none absolute inset-0 size-full" />

      {probe && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 border-l border-dashed border-ch1/40" style={{ left: `${probe.x * 100}%` }}>
          <div
            className={cn(
              "label absolute top-[44%] rounded-chip border border-border-strong bg-surface px-2.5 py-1.5 whitespace-nowrap text-text tabular-nums",
              probe.x > 0.75 ? "right-2" : "left-2",
            )}
          >
            Probe · {probe.ms} ms · {probe.value >= 0 ? "+" : "−"}
            {Math.abs(probe.value).toFixed(2)}
          </div>
        </div>
      )}

      <div className="wrap label absolute inset-x-0 bottom-3.5 flex flex-wrap items-center justify-between gap-2.5 text-muted">
        <div role="group" aria-label="Play My Samples" className="flex flex-wrap gap-2" onPointerEnter={warmAudio} onFocus={warmAudio}>
          {PADS.map((pad) => (
            <button
              key={pad.sample}
              type="button"
              aria-keyshortcuts={pad.key}
              data-flash={flash === pad.sample ? "" : undefined}
              onClick={() => void playPad(pad.sample)}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-surface px-3.5 uppercase",
                "transition-[border-color,box-shadow] duration-150 data-flash:border-ch1-glow data-flash:shadow-[0_0_12px_-2px_currentColor]",
                pad.tone,
              )}
            >
              {pad.dot && <span aria-hidden="true">●</span>}
              {pad.label}
              <kbd className="font-mono text-muted">{pad.key}</kbd>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={playing}
          aria-keyshortcuts="Space"
          onPointerEnter={warmAudio}
          onFocus={warmAudio}
          onClick={() => void toggleBeat()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ch1 px-[18px] text-on-ch1 uppercase transition-[filter] duration-150 hover:brightness-110"
        >
          <span aria-hidden="true">{playing ? "■" : "▶"}</span> Play Beat <kbd className="font-mono opacity-70">Space</kbd>
        </button>
      </div>
      {error && (
        <p role="alert" className="wrap label pointer-events-none absolute inset-x-0 top-11 flex justify-end text-error">
          Samples Didn’t Load · Try Again
        </p>
      )}
    </div>
  );
}
