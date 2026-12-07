import { useSyncExternalStore } from "react";

import type { SampleName } from "@/lib/audio";
import { isSoundOn, setSoundOn, subscribeSound } from "@/lib/sound-store";

// Lookahead scheduler on the AudioContext clock (DESIGN.md §9.2): a 25 ms timer
// queues every hit due in the next 100 ms, so timing never depends on the main
// thread. One loop plays at a time; starting another stops the first.
export const TICK_MS = 25;
export const LOOKAHEAD_S = 0.1;

export interface LoopRow {
  sample: SampleName;
  steps: string;
}

export interface LoopOptions {
  rows: readonly LoopRow[];
  bpm: number;
  /** Called every animation frame with the current step, or -1 before the first. */
  onStep?: (step: number) => void;
}

type Audio = typeof import("@/lib/audio");

let current: { id: string; stop: () => void } | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/**
 * Steps due before `horizon` (AudioContext seconds), starting from step `next`.
 * Pure, so the scheduling maths is unit-tested without an AudioContext.
 */
export function dueSteps(startAt: number, next: number, stepSeconds: number, horizon: number) {
  const due: { step: number; at: number }[] = [];
  while (startAt + next * stepSeconds < horizon) {
    due.push({ step: next, at: startAt + next * stepSeconds });
    next++;
  }
  return { due, next };
}

export function activeLoop(): string | null {
  return current?.id ?? null;
}

export function stopLoop() {
  current?.stop();
}

/** Starts a looping pattern under `id`. Resolves once samples are decoded and playback is scheduled. */
export async function startLoop(id: string, audio: Audio, { rows, bpm, onStep }: LoopOptions): Promise<void> {
  stopLoop();
  audio.stopPhrase();
  setSoundOn(true);
  await Promise.all(rows.map((row) => audio.load(row.sample)));

  const length = rows[0]?.steps.length ?? 16;
  const stepSeconds = 60 / bpm / 4;
  const startAt = audio.now() + 0.05;
  let next = 0;
  let raf = 0;

  const timer = window.setInterval(() => {
    const batch = dueSteps(startAt, next, stepSeconds, audio.now() + LOOKAHEAD_S);
    for (const { step, at } of batch.due) {
      for (const row of rows) if (row.steps[step % length] === "1") void audio.play(row.sample, at);
    }
    next = batch.next;
  }, TICK_MS);

  if (onStep) {
    const draw = () => {
      const elapsed = audio.now() - startAt;
      onStep(elapsed < 0 ? -1 : Math.floor(elapsed / stepSeconds) % length);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }

  const unsubscribe = subscribeSound(() => {
    if (!isSoundOn()) stopLoop();
  });

  const entry = {
    id,
    stop: () => {
      window.clearInterval(timer);
      cancelAnimationFrame(raf);
      unsubscribe();
      audio.stopAll();
      onStep?.(-1);
      if (current === entry) {
        current = null;
        emit();
      }
    },
  };
  current = entry;
  emit();
}

export function subscribeLoop(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** True while the loop with this id is playing. */
export function useLoopPlaying(id: string): boolean {
  return useSyncExternalStore(subscribeLoop, () => activeLoop() === id, () => false);
}
