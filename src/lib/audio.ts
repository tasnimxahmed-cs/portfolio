// Web Audio engine for the voice samples (DESIGN.md §6, §9.2).
// Loaded with a dynamic import on the first interaction, so it never ships in
// the initial bundle. Samples decode on first use only; nothing autoplays.
//
// Graph: source → channel gain → channel analyser → master → destination.
// Kicks route to CH1 (Software, mint); everything else to CH2 (A Cappella, amber).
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

export type Channel = "ch1" | "ch2";

export const CHANNEL_OF: Record<SampleName, Channel> = {
  kick: "ch1",
  "throat-kick": "ch1",
  "k-snare": "ch2",
  "pf-snare": "ch2",
  "hi-hat": "ch2",
  peh: "ch2",
  ride: "ch2",
  "crash-short": "ch2",
  "crash-long": "ch2",
};

interface ChannelNodes {
  gain: GainNode;
  analyser: AnalyserNode;
}

let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let channels: Record<Channel, ChannelNodes> | undefined;
let busyUntil = 0;
const buffers = new Map<SampleName, Promise<AudioBuffer>>();
const active = new Set<AudioBufferSourceNode>();
const playListeners = new Set<(name: SampleName, at: number) => void>();

function context(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.connect(ctx.destination);
    const make = (): ChannelNodes => {
      const gain = ctx!.createGain();
      const analyser = ctx!.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.6;
      gain.connect(analyser);
      analyser.connect(master!);
      return { gain, analyser };
    };
    channels = { ch1: make(), ch2: make() };
    // Turning sound off silences anything still ringing.
    subscribeSound(() => {
      if (!isSoundOn()) stopAll();
    });
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function candidates(name: SampleName): string[] {
  const probe = document.createElement("audio");
  const urls = [`/audio/vp/web/${name}.m4a`];
  if (probe.canPlayType('audio/ogg; codecs="opus"')) urls.unshift(`/audio/vp/web/${name}.ogg`);
  return urls;
}

async function decode(name: SampleName): Promise<AudioBuffer> {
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

export function load(name: SampleName): Promise<AudioBuffer> {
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

/** The per-channel analysers, for the live scope and the --pulse variable. */
export function analysers(): Record<Channel, AnalyserNode> {
  context();
  return { ch1: channels!.ch1.analyser, ch2: channels!.ch2.analyser };
}

/** True while a sample is sounding (or scheduled to), plus `tailSeconds`. */
export function isBusy(tailSeconds = 0): boolean {
  return !!ctx && ctx.currentTime < busyUntil + tailSeconds;
}

/** Notified whenever a sample is started, with its AudioContext start time. */
export function onPlay(listener: (name: SampleName, at: number) => void) {
  playListeners.add(listener);
  return () => void playListeners.delete(listener);
}

/** Plays a sample on its channel, optionally at an AudioContext time. */
export async function play(name: SampleName, when?: number) {
  const c = context();
  const buffer = await load(name);
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.connect(channels![CHANNEL_OF[name]].gain);
  const at = Math.max(when ?? c.currentTime, c.currentTime);
  source.start(at);
  busyUntil = Math.max(busyUntil, at + buffer.duration);
  active.add(source);
  source.onended = () => active.delete(source);
  for (const listener of playListeners) listener(name, at);
  return { at, duration: buffer.duration };
}

export function stopAll() {
  for (const source of active) {
    try {
      source.stop();
    } catch {
      // Already stopped.
    }
  }
  active.clear();
  busyUntil = ctx?.currentTime ?? 0;
}
