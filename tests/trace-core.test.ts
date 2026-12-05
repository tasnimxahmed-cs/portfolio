import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { decodeWav, findOnset, labelFromFile, lttb, makeTrace } from "../scripts/lib/trace-core";

/** Builds a mono WAV buffer from float samples. */
function wav(samples: number[], { sampleRate = 48000, format = "pcm16" }: { sampleRate?: number; format?: "pcm16" | "float32" } = {}) {
  const bytes = format === "pcm16" ? 2 : 4;
  const buf = new ArrayBuffer(44 + samples.length * bytes);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * bytes, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, format === "pcm16" ? 1 : 3, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * bytes, true);
  v.setUint16(32, bytes, true);
  v.setUint16(34, bytes * 8, true);
  str(36, "data");
  v.setUint32(40, samples.length * bytes, true);
  samples.forEach((s, i) =>
    format === "pcm16" ? v.setInt16(44 + i * 2, Math.round(s * 32767), true) : v.setFloat32(44 + i * 4, s, true),
  );
  return new Uint8Array(buf);
}

// 50 ms of silence, then a decaying 60 Hz "kick" for 200 ms.
const kick = [
  ...Array(2400).fill(0),
  ...Array.from({ length: 9600 }, (_, i) => Math.sin((2 * Math.PI * 60 * i) / 48000) * Math.exp(-i / 3000) * 0.8),
];

describe("decodeWav", () => {
  it("reads 16-bit PCM and 32-bit float the same way", () => {
    const a = decodeWav(wav(kick, { format: "pcm16" }));
    const b = decodeWav(wav(kick, { format: "float32" }));
    expect(a.sampleRate).toBe(48000);
    expect(a.samples.length).toBe(kick.length);
    expect(Math.abs(a.samples[3000] - b.samples[3000])).toBeLessThan(1e-3);
  });

  it("rejects files that are not WAV", () => {
    expect(() => decodeWav(new Uint8Array(64))).toThrow(/RIFF/);
  });
});

describe("makeTrace", () => {
  const trace = makeTrace(decodeWav(wav(kick)));

  it("skips leading silence", () => {
    const onset = findOnset(decodeWav(wav(kick)).samples, 48000);
    expect(onset).toBeGreaterThan(2300);
    expect(onset).toBeLessThanOrEqual(2400);
  });

  it("returns 300 points normalized to ±1 over 140 ms", () => {
    expect(trace.points).toHaveLength(300);
    expect(trace.windowMs).toBe(140);
    expect(Math.max(...trace.points.map(Math.abs))).toBe(1);
  });

  it("keeps the attack near the start of the window", () => {
    const peakIndex = trace.points.findIndex((p) => Math.abs(p) === 1);
    expect(peakIndex).toBeLessThan(60);
  });
});

describe("lttb", () => {
  it("keeps a single spike that plain decimation would drop", () => {
    const data = Array(10000).fill(0);
    data[4321] = 1;
    expect(Math.max(...lttb(data, 300))).toBe(1);
  });
});

describe("labelFromFile", () => {
  it("title-cases sample file names", () => {
    expect(labelFromFile("KICK.wav")).toBe("Kick");
    expect(labelFromFile("K SNARE.wav")).toBe("K Snare");
  });
});

describe("committed trace.json", () => {
  it("was generated from the real samples", () => {
    const data = JSON.parse(readFileSync(join(process.cwd(), "src/data/trace.json"), "utf8"));
    const kickTrace = data.traces.find((t: { channel: string }) => t.channel === "ch1");
    expect(kickTrace).toMatchObject({ file: "KICK.wav", label: "Kick", sampleRate: 48000, windowMs: 140 });
    const fresh = makeTrace(decodeWav(readFileSync(join(process.cwd(), "public/audio/vp/KICK.wav"))));
    expect(kickTrace.points).toEqual(fresh.points);
  });
});
