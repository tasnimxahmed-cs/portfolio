// Web Audio engine for the voice samples (DESIGN.md §6, §9.3).
// Loaded with a dynamic import on the first interaction, so it never ships in
// the initial bundle. Samples decode on first use only; nothing autoplays.
//
// Graph: source → analyser → master → destination. One analyser feeds the
// hero's live scope, --pulse and the spectrum bars.
import { isSoundOn, subscribeSound } from "@/lib/sound-store";

export type SampleName =
  | "kick"
  | "k-snare"
  | "pf-snare"
  | "hi-hat"
  | "peh"
  | "ride"
  | "crash-short"
  | "crash-long"
  | "throat-kick";

/** Everything in public/audio/vp/web/: the samples plus the pre-rendered hero phrase. */
export type SoundName = SampleName | "phrase";

let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let analyserNode: AnalyserNode | undefined;
let busyUntil = 0;
let phrase: AudioBufferSourceNode | undefined;
const buffers = new Map<SoundName, Promise<AudioBuffer>>();
const active = new Set<AudioBufferSourceNode>();
const playListeners = new Set<(name: SoundName, at: number) => void>();

function context(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.connect(ctx.destination);
    analyserNode = ctx.createAnalyser();
    analyserNode.fftSize = 2048;
    analyserNode.smoothingTimeConstant = 0.6;
    analyserNode.connect(master);
    // Turning sound off silences anything still ringing.
    subscribeSound(() => {
      if (!isSoundOn()) stopAll();
    });
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function candidates(name: SoundName): string[] {
  const probe = document.createElement("audio");
  const urls = [`/audio/vp/web/${name}.m4a`];
  if (probe.canPlayType('audio/ogg; codecs="opus"')) urls.unshift(`/audio/vp/web/${name}.ogg`);
  return urls;
}

async function decode(name: SoundName): Promise<AudioBuffer> {
  let lastError: unknown;
  for (const url of candidates(name)) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await context().decodeAudioData(await res.arrayBuffer());
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export function load(name: SoundName): Promise<AudioBuffer> {
  let pending = buffers.get(name);
  if (!pending) {
    pending = decode(name);
    pending.catch(() => buffers.delete(name));
    buffers.set(name, pending);
  }
  return pending;
}

export function now(): number {
  return context().currentTime;
}

/** The one analyser, for the live scope, --pulse and the spectrum bars. */
export function analyser(): AnalyserNode {
  context();
  return analyserNode!;
}

/** True while a sound is playing (or scheduled to), plus `tailSeconds`. */
export function isBusy(tailSeconds = 0): boolean {
  return !!ctx && ctx.currentTime < busyUntil + tailSeconds;
}

/** Notified whenever a sound is started, with its AudioContext start time. */
export function onPlay(listener: (name: SoundName, at: number) => void) {
  playListeners.add(listener);
  return () => void playListeners.delete(listener);
}

async function start(name: SoundName, when?: number) {
  const c = context();
  const buffer = await load(name);
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.connect(analyserNode!);
  const at = Math.max(when ?? c.currentTime, c.currentTime);
  source.start(at);
  busyUntil = Math.max(busyUntil, at + buffer.duration);
  active.add(source);
  source.addEventListener("ended", () => {
    active.delete(source);
    // A sound stopped early shouldn't keep the scope and pulse awake.
    if (active.size === 0) busyUntil = Math.min(busyUntil, c.currentTime);
  });
  for (const listener of playListeners) listener(name, at);
  return { source, at, duration: buffer.duration };
}

/** Plays a sample, optionally at an AudioContext time. */
export async function play(name: SampleName, when?: number) {
  const { at, duration } = await start(name, when);
  return { at, duration };
}

/**
 * Plays the hero phrase once (DESIGN.md §9.3). `ended` resolves when it
 * finishes or is stopped (by `stop`, the Sound pill or another phrase).
 */
export async function playPhrase() {
  stopPhrase();
  const { source } = await start("phrase");
  phrase = source;
  const ended = new Promise<void>((resolve) => source.addEventListener("ended", () => resolve(), { once: true }));
  void ended.then(() => {
    if (phrase === source) phrase = undefined;
  });
  return { ended, stop: () => stopSource(source) };
}

export function stopPhrase() {
  if (phrase) stopSource(phrase);
}

function stopSource(source: AudioBufferSourceNode) {
  try {
    source.stop();
  } catch {
    // Already stopped.
  }
}

export function stopAll() {
  for (const source of active) stopSource(source);
  active.clear();
  busyUntil = ctx?.currentTime ?? 0;
}
