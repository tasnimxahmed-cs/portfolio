// Pure helpers for turning an audio sample into a scope trace.
// Kept free of file I/O so they can be unit tested.

export interface DecodedWav {
  sampleRate: number;
  channels: number;
  /** Mono samples in the range -1..1 (channels averaged). */
  samples: Float32Array;
}

/** Parses a RIFF/WAVE buffer: PCM 8/16/24/32-bit integer or 32/64-bit float. */
export function decodeWav(buf: Uint8Array): DecodedWav {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const tag = (o: number) => String.fromCharCode(buf[o], buf[o + 1], buf[o + 2], buf[o + 3]);
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("Not a RIFF/WAVE file");

  let format = 0;
  let channels = 0;
  let sampleRate = 0;
  let bits = 0;
  let data: { offset: number; size: number } | undefined;

  for (let o = 12; o + 8 <= buf.length; ) {
    const id = tag(o);
    const size = view.getUint32(o + 4, true);
    const body = o + 8;
    if (id === "fmt ") {
      format = view.getUint16(body, true);
      channels = view.getUint16(body + 2, true);
      sampleRate = view.getUint32(body + 4, true);
      bits = view.getUint16(body + 14, true);
      // WAVE_FORMAT_EXTENSIBLE: the real format is the first 2 bytes of the sub-format GUID.
      if (format === 0xfffe && size >= 26) format = view.getUint16(body + 24, true);
    } else if (id === "data") {
      data = { offset: body, size: Math.min(size, buf.length - body) };
    }
    o = body + size + (size % 2);
  }
  if (!data || !channels || !sampleRate) throw new Error("WAV is missing fmt or data chunk");

  const bytes = bits / 8;
  const frames = Math.floor(data.size / (bytes * channels));
  const read = (o: number): number => {
    if (format === 3) return bits === 64 ? view.getFloat64(o, true) : view.getFloat32(o, true);
    if (format !== 1) throw new Error(`Unsupported WAV format ${format}`);
    switch (bits) {
      case 8:
        return (view.getUint8(o) - 128) / 128;
      case 16:
        return view.getInt16(o, true) / 32768;
      case 24: {
        const v = view.getUint8(o) | (view.getUint8(o + 1) << 8) | (view.getInt8(o + 2) << 16);
        return v / 8388608;
      }
      case 32:
        return view.getInt32(o, true) / 2147483648;
      default:
        throw new Error(`Unsupported bit depth ${bits}`);
    }
  };

  const samples = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let c = 0; c < channels; c++) sum += read(data.offset + (f * channels + c) * bytes);
    samples[f] = sum / channels;
  }
  return { sampleRate, channels, samples };
}

/**
 * Index of the first sample louder than `threshold` x the sample's own peak,
 * minus a short pre-roll so the attack starts just inside the frame.
 */
export function findOnset(samples: Float32Array, sampleRate: number, threshold = 0.02, preRollMs = 0.5): number {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  if (peak === 0) return 0;
  const limit = peak * threshold;
  const first = samples.findIndex((s) => Math.abs(s) >= limit);
  return Math.max(0, first - Math.round((preRollMs / 1000) * sampleRate));
}

/** Largest-Triangle-Three-Buckets downsampling: keeps peaks and the overall shape. */
export function lttb(values: ArrayLike<number>, threshold: number): number[] {
  const n = values.length;
  if (threshold >= n || threshold < 3) return Array.from(values);
  const out: number[] = [values[0]];
  const every = (n - 2) / (threshold - 2);
  let a = 0;
  for (let i = 0; i < threshold - 2; i++) {
    const nextStart = Math.floor((i + 1) * every) + 1;
    const nextEnd = Math.min(Math.floor((i + 2) * every) + 1, n);
    let avgX = 0;
    let avgY = 0;
    for (let j = nextStart; j < nextEnd; j++) {
      avgX += j;
      avgY += values[j];
    }
    const len = Math.max(1, nextEnd - nextStart);
    avgX /= len;
    avgY /= len;

    const start = Math.floor(i * every) + 1;
    const end = Math.floor((i + 1) * every) + 1;
    let maxArea = -1;
    let pick = start;
    for (let j = start; j < end; j++) {
      const area = Math.abs((a - avgX) * (values[j] - values[a]) - (a - j) * (avgY - values[a]));
      if (area > maxArea) {
        maxArea = area;
        pick = j;
      }
    }
    out.push(values[pick]);
    a = pick;
  }
  out.push(values[n - 1]);
  return out;
}

export function normalize(values: number[]): number[] {
  const peak = values.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return peak === 0 ? values.map(() => 0) : values.map((v) => v / peak);
}

export interface TraceOptions {
  windowMs?: number;
  points?: number;
}

/** Sample -> trace: skip leading silence, take `windowMs`, downsample, normalize to ±1. */
export function makeTrace(wav: DecodedWav, { windowMs = 140, points = 300 }: TraceOptions = {}) {
  const start = findOnset(wav.samples, wav.sampleRate);
  const length = Math.round((windowMs / 1000) * wav.sampleRate);
  const window = new Float32Array(length); // zero-padded if the sample is shorter
  window.set(wav.samples.subarray(start, start + length));
  const values = normalize(lttb(window, points)).map((v) => Math.round(v * 1000) / 1000);
  return { sampleRate: wav.sampleRate, windowMs, points: values };
}

export interface ExcerptOptions {
  startMs: number;
  windowMs: number;
  points?: number;
  /** Fraction of the window, at each end, faded to zero so the excerpt loops seamlessly. */
  taper?: number;
}

/**
 * A fixed window of a longer recording (the hero phrase, DESIGN.md §9.3):
 * downsampled, with raised-cosine tapers so both ends meet at zero, then
 * normalized to ±1.
 */
export function makeExcerpt(wav: DecodedWav, { startMs, windowMs, points = 300, taper = 0.1 }: ExcerptOptions) {
  const start = Math.round((startMs / 1000) * wav.sampleRate);
  const length = Math.round((windowMs / 1000) * wav.sampleRate);
  const window = new Float32Array(length);
  window.set(wav.samples.subarray(start, start + length));
  const values = lttb(window, points);
  const edge = Math.max(1, Math.round(values.length * taper));
  for (let i = 0; i < edge; i++) {
    const gain = 0.5 - 0.5 * Math.cos((Math.PI * i) / edge);
    values[i] *= gain;
    values[values.length - 1 - i] *= gain;
  }
  const out = normalize(values).map((v) => Math.round(v * 1000) / 1000 || 0);
  return { sampleRate: wav.sampleRate, startMs, windowMs, points: out };
}

/** "K SNARE.wav" -> "K Snare" */
export function labelFromFile(file: string): string {
  return file
    .replace(/\.[^.]+$/, "")
    .split(/[\s_-]+/)
    .map((w) => (w.length <= 1 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join(" ");
}
