// Web Audio engine for the voice samples (DESIGN.md §6).
// Loaded with a dynamic import on the first click, so it never ships in the
// initial bundle. Samples decode on first use only; nothing ever autoplays.
import { subscribeSound } from "@/lib/sound-store";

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

let ctx: AudioContext | undefined;
let master: GainNode | undefined;
const buffers = new Map<SampleName, Promise<AudioBuffer>>();
const active = new Set<AudioBufferSourceNode>();

function context(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.connect(ctx.destination);
    // Turning sound off silences anything still ringing.
    subscribeSound(() => {
      if (localStorage.getItem("sound") !== "on") stopAll();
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

/** Plays a sample, optionally at an AudioContext time. Resolves with the start time and length. */
export async function play(name: SampleName, when?: number) {
  const c = context();
  const buffer = await load(name);
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.connect(master!);
  const at = Math.max(when ?? c.currentTime, c.currentTime);
  source.start(at);
  active.add(source);
  source.onended = () => active.delete(source);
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
}
