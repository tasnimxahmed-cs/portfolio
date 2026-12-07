"use client";

import { useEffect, useRef, useState } from "react";

import { formatTime, fractionAt, seekByKey } from "@/lib/scrub";
import { cn } from "@/lib/utils";

// DESIGN.md §9.8 demo player: a waveform scrubber with an amber progress fill,
// a draggable playhead (a slider: arrow keys, Page keys, Home/End), tabular
// time, Space to play or pause while focused, and one clip at a time across
// the page. Until a demo file exists it renders its disabled TODO state.

let playing: HTMLAudioElement | null = null;

const PlayIcon = ({ size, className }: { size: number; className: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4 2l10 6-10 6z" className={className} />
  </svg>
);
const PauseIcon = ({ size, className }: { size: number; className: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" className={className} />
  </svg>
);

export function DemoPlayer({
  src,
  title,
  wave,
  size,
  todo,
  className,
}: {
  /** The demo clip; missing until Tas uploads one. */
  src?: string;
  title: string;
  /** Path data for the waveform (300×36 on cards, 600×70 on the detail page). */
  wave: { d: string; width: number; height: number };
  size: "card" | "panel";
  /** What renders beside the disabled control while there is no clip. */
  todo: React.ReactNode;
  className?: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const el = audio.current;
    return () => {
      if (el && playing === el) playing = null;
    };
  }, []);

  const panel = size === "panel";
  const button = panel
    ? "grid size-[52px] flex-none place-items-center rounded-full bg-ch2"
    : "grid size-11 flex-none place-items-center rounded-full border border-ch2";
  const icon = panel ? "fill-on-ch2" : "fill-ch2";
  const waveBox = panel ? "block h-[70px] w-full" : "h-9 w-full";

  const waveSvg = (cls: string) => (
    <svg viewBox={`0 0 ${wave.width} ${wave.height}`} preserveAspectRatio="none" className={waveBox} aria-hidden="true">
      <path d={wave.d} fill="none" strokeWidth={panel ? 1.6 : 1.5} className={cls} />
    </svg>
  );

  if (!src) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <button type="button" disabled aria-label={`Play the demo snippet of ${title} (coming soon)`} className={cn(button, "opacity-50")}>
          <PlayIcon size={panel ? 16 : 14} className={icon} />
        </button>
        {!panel && <div className="min-w-[120px] flex-1">{waveSvg("stroke-ch2-dim")}</div>}
        <span className="text-small text-text-2">{todo}</span>
      </div>
    );
  }

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      if (playing && playing !== el) playing.pause();
      playing = el;
      void el.play();
    } else el.pause();
  };
  const seek = (t: number) => {
    if (audio.current) audio.current.currentTime = t;
    setTime(t);
  };
  const fromPointer = (x: number) => {
    const box = track.current?.getBoundingClientRect();
    if (box && duration) seek(fractionAt(x, box.left, box.width) * duration);
  };
  const progress = duration ? time / duration : 0;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onEnded={() => setOn(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={`Seek in the demo snippet of ${title}`}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
        className="demo-track relative cursor-pointer touch-none"
        style={{ "--progress": progress } as React.CSSProperties}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e.clientX);
        }}
        onKeyDown={(e) => {
          if (e.key === " ") {
            e.preventDefault();
            return toggle();
          }
          const next = seekByKey(e.key, time, duration);
          if (next === null) return;
          e.preventDefault();
          seek(next);
        }}
      >
        {waveSvg("stroke-ch2-dim")}
        <div className="demo-fill absolute inset-0">{waveSvg("stroke-ch2")}</div>
        <span aria-hidden="true" className="demo-head" />
      </div>
      <div className="flex items-center gap-3.5">
        {/* The name follows the visible state, so no aria-pressed (it would read twice). */}
        <button type="button" aria-label={`${on ? "Pause" : "Play"} the demo snippet of ${title}`} className={button} onClick={toggle}>
          {on ? <PauseIcon size={panel ? 16 : 14} className={icon} /> : <PlayIcon size={panel ? 16 : 14} className={icon} />}
        </button>
        <span className="label text-muted tabular-nums">
          {formatTime(time)} / {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
