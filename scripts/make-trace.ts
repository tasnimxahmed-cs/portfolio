// Build-time scope trace generator (DESIGN.md §7).
// Usage: pnpm trace   (reads public/audio/vp/*.wav, writes src/data/trace.json)
// Sample-agnostic: change SOURCES to point the hero at any other WAV.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { decodeWav, labelFromFile, makeTrace } from "./lib/trace-core";

const SAMPLE_DIR = join(process.cwd(), "public/audio/vp");
const OUT = join(process.cwd(), "src/data/trace.json");

const SOURCES = [
  { channel: "ch1", file: "KICK.wav" },
  { channel: "ch2", file: "K SNARE.wav" },
] as const;

const traces = SOURCES.map(({ channel, file }) => {
  const wav = decodeWav(readFileSync(join(SAMPLE_DIR, file)));
  return { channel, file, label: labelFromFile(file), ...makeTrace(wav) };
});

writeFileSync(OUT, JSON.stringify({ traces }, null, 2) + "\n");
for (const t of traces) {
  const peak = t.points.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  console.log(`${t.channel} ${t.label}: ${t.points.length} points, ${t.sampleRate / 1000} kHz, ${t.windowMs} ms, peak ${peak}`);
}
