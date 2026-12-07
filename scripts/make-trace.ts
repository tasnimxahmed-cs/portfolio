// Build-time scope trace generator (DESIGN.md §7, §9.3).
// Usage: pnpm trace   (reads public/audio/vp/*.wav, writes src/data/trace.json)
//
// - `phrase`: the hero's one CH1 trace, a ~1-beat excerpt of PHRASE.wav (run
//   `pnpm phrase` first). Its ends are tapered to zero, so two copies side by
//   side loop seamlessly for the idle drift.
// - `traces`: single-sample traces, used by the generated OG images.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { LOOP_BPM } from "../src/lib/loop-pattern";
import { decodeWav, labelFromFile, makeExcerpt, makeTrace } from "./lib/trace-core";

const SAMPLE_DIR = join(process.cwd(), "public/audio/vp");
const OUT = join(process.cwd(), "src/data/trace.json");

const SOURCES = [
  { channel: "ch1", file: "KICK.wav" },
  { channel: "ch2", file: "K SNARE.wav" },
] as const;

// Beat 3 of bar 1 (kick, then two hi-hats), starting just before the kick so
// the taper never eats its attack.
const BEAT_MS = 60_000 / LOOP_BPM;
export const PHRASE_WINDOW = { file: "PHRASE.wav", startMs: 2 * BEAT_MS - 60, windowMs: BEAT_MS } as const;

const read = (file: string) => decodeWav(readFileSync(join(SAMPLE_DIR, file)));

const phrase = { file: PHRASE_WINDOW.file, ...makeExcerpt(read(PHRASE_WINDOW.file), PHRASE_WINDOW) };
const traces = SOURCES.map(({ channel, file }) => ({ channel, file, label: labelFromFile(file), ...makeTrace(read(file)) }));

writeFileSync(OUT, JSON.stringify({ phrase, traces }, null, 2) + "\n");
const peak = (points: number[]) => points.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
console.log(`phrase: ${phrase.points.length} points, ${phrase.startMs}–${phrase.startMs + phrase.windowMs} ms, peak ${peak(phrase.points)}, ends ${phrase.points[0]} / ${phrase.points.at(-1)}`);
for (const t of traces) {
  console.log(`${t.channel} ${t.label}: ${t.points.length} points, ${t.sampleRate / 1000} kHz, ${t.windowMs} ms, peak ${peak(t.points)}`);
}
