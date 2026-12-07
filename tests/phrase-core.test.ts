import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { LOOP_BPM, LOOP_ROWS } from "../src/lib/loop-pattern";
import { encodeWav16, mixPhrase, stepLength } from "../scripts/lib/phrase-core";
import { decodeWav, makeExcerpt } from "../scripts/lib/trace-core";

const peakOf = (xs: ArrayLike<number>) => Array.from(xs).reduce((m, v) => Math.max(m, Math.abs(v)), 0);

describe("mixPhrase", () => {
  it("is exactly the requested number of bars long", () => {
    const out = mixPhrase([{ sample: "a", steps: "1000100010001000" }], { a: new Float32Array([1, 0.5]) }, { bpm: 96, bars: 2, sampleRate: 48000 });
    expect(stepLength(96, 48000)).toBe(7500); // a 16th at 96 BPM is 156.25 ms
    expect(out.length).toBe(7500 * 16 * 2);
  });

  it("places each hit on its step and normalizes the peak to -1 dBFS", () => {
    const out = mixPhrase([{ sample: "a", steps: "0100" }], { a: new Float32Array([0.25]) }, { bpm: 60, bars: 1, sampleRate: 8, fadeMs: 0 });
    // 60 BPM at 8 Hz: a 16th is 2 samples, so step 2 lands on index 2.
    expect(Array.from(out).findIndex((v) => v !== 0)).toBe(2);
    expect(peakOf(out)).toBeCloseTo(10 ** (-1 / 20), 5);
  });

  it("cuts hits that ring past the end and fades the last samples", () => {
    const out = mixPhrase([{ sample: "a", steps: "0001" }], { a: new Float32Array(100).fill(1) }, { bpm: 60, bars: 1, sampleRate: 8, fadeMs: 250 });
    expect(out.length).toBe(8);
    expect(out[7]).toBe(0);
  });

  it("throws on a missing sample", () => {
    expect(() => mixPhrase([{ sample: "nope", steps: "1" }], {}, { bpm: 96, bars: 1, sampleRate: 48000 })).toThrow(/nope/);
  });

  it("round-trips through the WAV encoder", () => {
    const wav = decodeWav(encodeWav16(new Float32Array([0, 0.5, -0.5]), 48000));
    expect(wav.sampleRate).toBe(48000);
    expect(Array.from(wav.samples).map((v) => Math.round(v * 100) / 100)).toEqual([0, 0.5, -0.5]);
  });
});

describe("committed PHRASE.wav", () => {
  const wav = decodeWav(readFileSync(join(process.cwd(), "public/audio/vp/PHRASE.wav")));

  it("is 2 bars of the Lab loop at 96 BPM, peaking at or below -1 dBFS", () => {
    expect(LOOP_BPM).toBe(96);
    expect(wav.sampleRate).toBe(48000);
    expect(wav.samples.length).toBe(stepLength(96, 48000) * LOOP_ROWS[0].steps.length * 2);
    expect(peakOf(wav.samples)).toBeLessThanOrEqual(0.892);
    expect(peakOf(wav.samples)).toBeGreaterThan(0.85);
  });

  it("matches trace.json's phrase excerpt, which starts and ends at zero", () => {
    const { phrase } = JSON.parse(readFileSync(join(process.cwd(), "src/data/trace.json"), "utf8"));
    const fresh = makeExcerpt(wav, { startMs: phrase.startMs, windowMs: phrase.windowMs });
    expect(phrase.points).toEqual(fresh.points);
    expect(phrase.points[0]).toBe(0);
    expect(phrase.points.at(-1)).toBe(0);
  });
});
