"use client";

import { useEffect, useRef, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { LOOP_BPM } from "@/lib/loop-pattern";
import { isCalm, useMotion } from "@/lib/motion-store";
import { stopLoop } from "@/lib/scheduler";
import { setSoundOn } from "@/lib/sound-store";

// Fetch the audio engine on hover or focus, so the first press plays sooner.
const warmAudio = () => void import("@/lib/audio");

const DRIFT_MS = 4000; // matches .scope-drift in globals.css
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
let fineQuery: MediaQueryList | undefined;
/** One MediaQueryList for the page, read on every pointer move. */
const finePointer = () => (fineQuery ??= matchMedia(FINE_POINTER)).matches;

/**
 * The interactive layer of the hero scope (DESIGN.md §9.3): one "Hear My
 * Beatbox" control, the pointer probe and the live canvas. The static layers
 * passed as children are the first paint and the idle state.
 */
export function ScopeLive({
  points,
  windowMs,
  copiesInView,
  children,
}: {
  points: number[];
  windowMs: number;
  /** How many copies of the excerpt fit across the band (for the probe readout). */
  copiesInView: number;
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const canvasMounted = useRef(false);
  const stopCanvas = useRef<(() => void) | undefined>(undefined);
  const stopPhrase = useRef<(() => void) | undefined>(undefined);
  const cancelled = useRef(false);
  const probe = useRef<{ x: number; width: number; drift: Animation | undefined } | null>(null);
  const probeFrame = useRef(0);
  const calm = useMotion() === "calm";
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  async function toggle() {
    if (playing) {
      cancelled.current = true;
      stopPhrase.current?.();
      return;
    }
    cancelled.current = false;
    setPlaying(true);
    try {
      setSoundOn(true);
      stopLoop();
      const audio = await import("@/lib/audio");
      if (!canvasMounted.current && !isCalm() && canvasRef.current && rootRef.current) {
        canvasMounted.current = true;
        const { mountScopeCanvas } = await import("@/lib/scope-canvas");
        stopCanvas.current = mountScopeCanvas(canvasRef.current, rootRef.current, audio);
      }
      const run = await audio.playPhrase();
      stopPhrase.current = run.stop;
      if (cancelled.current) run.stop();
      setError(false);
      await run.ended;
    } catch {
      setError(true);
    } finally {
      stopPhrase.current = undefined;
      setPlaying(false);
    }
  }

  // Calm (or leaving the page) stops the live canvas; the static trace remains.
  useEffect(() => {
    if (!calm) return;
    stopCanvas.current?.();
    stopCanvas.current = undefined;
    canvasMounted.current = false;
  }, [calm]);
  useEffect(
    () => () => {
      stopPhrase.current?.();
      stopCanvas.current?.();
      cancelAnimationFrame(probeFrame.current);
    },
    [],
  );

  // The probe reads the point under the pointer, following the idle drift, so
  // it keeps updating (one rAF) while the pointer rests on the scope.
  function drawProbe() {
    probeFrame.current = 0;
    const root = rootRef.current;
    const chip = chipRef.current;
    const p = probe.current;
    if (!root || !chip || !p) return;
    const frac = Math.min(1, Math.max(0, p.x / p.width));
    const time = p.drift?.currentTime;
    const phase = typeof time === "number" ? (time % DRIFT_MS) / DRIFT_MS : 0;
    const u = (frac * copiesInView + phase) % 1;
    const value = points[Math.round(u * (points.length - 1))];
    chip.textContent = `t ${Math.round(u * windowMs)} ms · ${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(2)}`;
    root.style.setProperty("--probe-x", `${p.x.toFixed(1)}px`);
    root.toggleAttribute("data-probe-flip", frac > 0.75);
    if (p.drift?.playState === "running") probeFrame.current = requestAnimationFrame(drawProbe);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch" || !finePointer()) return;
    const root = e.currentTarget;
    if (!probe.current) {
      const rect = root.getBoundingClientRect();
      const drift = root.querySelector(".scope-drift")?.getAnimations()[0];
      probe.current = { x: 0, width: rect.width, drift };
      root.dataset.probe = "";
    }
    probe.current.x = e.clientX - root.getBoundingClientRect().left;
    if (!probeFrame.current) probeFrame.current = requestAnimationFrame(drawProbe);
  }

  function onPointerLeave(e: React.PointerEvent<HTMLDivElement>) {
    probe.current = null;
    cancelAnimationFrame(probeFrame.current);
    probeFrame.current = 0;
    delete e.currentTarget.dataset.probe;
  }

  return (
    <div
      ref={rootRef}
      className="scope-root group theme-dark relative h-[clamp(220px,30vw,380px)] overflow-hidden border-y border-scope-edge bg-scope"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
      <canvas ref={canvasRef} aria-hidden="true" className="scope-live-canvas pointer-events-none absolute inset-0 size-full" />

      <div aria-hidden="true" className="scope-probe pointer-events-none absolute inset-y-0 left-(--probe-x) border-l border-dashed border-ch1/45">
        <div
          ref={chipRef}
          className="label absolute top-[44%] left-2 rounded-chip border border-border-strong bg-surface px-2.5 py-1.5 whitespace-nowrap text-text tabular-nums normal-case group-data-probe-flip:right-2 group-data-probe-flip:left-auto"
        />
      </div>

      <div className="wrap absolute inset-x-0 bottom-3.5 flex items-center justify-end gap-3">
        <span className="label hidden text-muted md:inline">2 Bars · {LOOP_BPM}&nbsp;BPM</span>
        {/* The accessible name follows the visible label (WCAG 2.5.3), so no
            aria-pressed: a swapped label plus a pressed state reads twice. */}
        <button
          type="button"
          data-playing={playing || undefined}
          aria-label={playing ? "Stop my beatbox" : "Hear my beatbox: a 2-bar phrase made from my own samples"}
          onPointerEnter={warmAudio}
          onFocus={warmAudio}
          onClick={() => void toggle()}
          className={buttonVariants({ variant: "secondary" }, "scope-play bg-scope/85")}
        >
          <span aria-hidden="true">{playing ? "■" : "▶"}</span>
          {playing ? "Stop" : "Hear My Beatbox"}
        </button>
      </div>
      {error && (
        <p role="alert" className="wrap label pointer-events-none absolute inset-x-0 top-11 flex justify-end text-error">
          The Phrase Didn’t Load · Try Again
        </p>
      )}
    </div>
  );
}
