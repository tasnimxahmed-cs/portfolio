// Renders the hero phrase (DESIGN.md §9.3): the Lab loop from src/lib/loop-pattern.ts,
// 2 bars at 96 BPM, mixed from the WAVs in public/audio/vp/.
// Usage: pnpm phrase   (writes public/audio/vp/PHRASE.wav and its web copies; needs ffmpeg)
// Then run `pnpm trace` to regenerate src/data/trace.json from it.
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { LOOP_BPM, LOOP_ROWS } from "../src/lib/loop-pattern";
import { encodeWav16, mixPhrase } from "./lib/phrase-core";
import { decodeWav } from "./lib/trace-core";

const DIR = join(process.cwd(), "public/audio/vp");
const OUT = "PHRASE.wav";
const SAMPLE_RATE = 48000;
const BARS = 2;

const slug = (file: string) => file.replace(/\.wav$/i, "").toLowerCase().replace(/\s+/g, "-");

const samples: Record<string, Float32Array> = {};
for (const file of readdirSync(DIR).filter((f) => /\.wav$/i.test(f) && f !== OUT)) {
  const wav = decodeWav(readFileSync(join(DIR, file)));
  if (wav.sampleRate !== SAMPLE_RATE) throw new Error(`${file} is ${wav.sampleRate} Hz; expected ${SAMPLE_RATE}`);
  samples[slug(file)] = wav.samples;
}

const mix = mixPhrase(LOOP_ROWS, samples, { bpm: LOOP_BPM, bars: BARS, sampleRate: SAMPLE_RATE });
writeFileSync(join(DIR, OUT), encodeWav16(mix, SAMPLE_RATE));
console.log(`${OUT}: ${BARS} bars at ${LOOP_BPM} BPM, ${(mix.length / SAMPLE_RATE).toFixed(3)} s`);

const encode = spawnSync("pnpm", ["-s", "audio", OUT], { stdio: "inherit", shell: true });
if (encode.status !== 0) throw new Error("encoding failed");
