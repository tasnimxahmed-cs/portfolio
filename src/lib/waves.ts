// Decorative decaying-sine paths drawn on the server (Contact.dc.html: the
// rule under the lead and the success "ack" trace).

function path(points: number, x: (i: number) => number, y: (i: number) => number) {
  let d = "";
  for (let i = 0; i <= points; i++) d += `${i ? "L" : "M"}${x(i)} ${y(i).toFixed(1)}`;
  return d;
}

/** 1200×40 ringing wave that settles to the center line. */
export const leadWave = path(
  150,
  (i) => i * 8,
  (i) => 20 - 14 * Math.sin((i / 150) * Math.PI * 14) * Math.exp((-i / 150) * 3),
);

/** 300×50 acknowledgement blip for the success state. */
export const ackWave = path(
  150,
  (i) => i * 2,
  (i) => 25 - 20 * Math.sin((i / 150) * Math.PI * 6) * Math.exp(-i / 50),
);

export type SignatureKind = "kick" | "step" | "noise" | "wave";

/** 520×120 waveform header for a /work card (Work.dc.html). Deterministic, so it prerenders. */
export function signature(kind: SignatureKind, seed: number) {
  const shape = signatureShape(kind, seed);
  return path(
    260,
    (i) => i * 2,
    (i) => 60 - 44 * shape(i / 260, i),
  );
}

/**
 * The same signature as a seamless loop for the hover drift (DESIGN.md §9.8):
 * the wave, then its mirror image, twice over (2080×120). The first 520 units
 * match `signature()`, and sliding the path left by half returns to the start.
 */
export function signatureLoop(kind: SignatureKind, seed: number) {
  const shape = signatureShape(kind, seed);
  const at = (i: number) => {
    const j = i % 520;
    const k = j <= 260 ? j : 520 - j;
    return 60 - 44 * shape(k / 260, k);
  };
  return path(1040, (i) => i * 2, at);
}

function signatureShape(kind: SignatureKind, seed: number) {
  const shape: Record<SignatureKind, (t: number, i: number) => number> = {
    kick: (t) => Math.sin(t * Math.PI * (10 + seed)) * Math.exp(-t * 3.2),
    step: (t) => Math.sign(Math.sin(t * Math.PI * (6 + seed))) * 0.6 * (1 - t * 0.5),
    noise: (t, i) => ((Math.sin(i * 12.9898 * (seed + 1)) * 43758.5453) % 1) * Math.exp(-t * 4),
    wave: (t) => 0.55 * Math.sin(t * Math.PI * (4 + seed)) + 0.25 * Math.sin(t * Math.PI * (17 + seed)),
  };
  return shape[kind];
}

/** 600×60 confirmation blip for the order page. */
export const orderAck = path(
  150,
  (i) => i * 4,
  (i) => 30 - 24 * Math.sin((i / 150) * Math.PI * 9) * Math.exp((-i * 2) / 90),
);
