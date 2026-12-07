// Pure helpers for rendering the hero phrase (DESIGN.md §9.3): a step pattern
// mixed from mono samples, plus a WAV encoder. No file I/O, so they can be
// unit tested.

export interface PhraseRow {
  sample: string;
  /** One character per 16th note: "1" plays the sample. */
  steps: string;
}

export interface MixOptions {
  bpm: number;
  bars: number;
  sampleRate: number;
  /** Peak level of the result, in dBFS. */
  peakDb?: number;
  /** Fade at the very end, so a hit cut off by the bar line doesn't click. */
  fadeMs?: number;
}

/** Length of one 16th note, in samples. */
export function stepLength(bpm: number, sampleRate: number) {
  return Math.round((60 / bpm / 4) * sampleRate);
}

/** Mixes `bars` repeats of the pattern, then peak-normalizes to `peakDb`. */
export function mixPhrase(
  rows: readonly PhraseRow[],
  samples: Record<string, Float32Array>,
  { bpm, bars, sampleRate, peakDb = -1, fadeMs = 20 }: MixOptions,
): Float32Array {
  const steps = rows[0]?.steps.length ?? 16;
  const step = stepLength(bpm, sampleRate);
  const out = new Float32Array(step * steps * bars);

  for (let bar = 0; bar < bars; bar++) {
    for (const row of rows) {
      const sample = samples[row.sample];
      if (!sample) throw new Error(`Missing sample "${row.sample}"`);
      for (let i = 0; i < row.steps.length; i++) {
        if (row.steps[i] !== "1") continue;
        const at = (bar * steps + i) * step;
        const end = Math.min(out.length, at + sample.length);
        for (let j = at; j < end; j++) out[j] += sample[j - at];
      }
    }
  }

  const fade = Math.min(out.length, Math.round((fadeMs / 1000) * sampleRate));
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;

  let peak = 0;
  for (const s of out) peak = Math.max(peak, Math.abs(s));
  if (peak > 0) {
    const gain = 10 ** (peakDb / 20) / peak;
    for (let i = 0; i < out.length; i++) out[i] *= gain;
  }
  return out;
}

/** 16-bit PCM mono WAV. */
export function encodeWav16(samples: Float32Array, sampleRate: number): Uint8Array {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true));
  return new Uint8Array(buf);
}
