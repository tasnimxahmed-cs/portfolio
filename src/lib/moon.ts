// Moon phase from the date alone (DESIGN.md §7). No API, no tracking.
export const SYNODIC_MONTH = 29.530588853;
export const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const DAY_MS = 86_400_000;

export const PHASE_NAMES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
] as const;

export interface MoonPhase {
  /** Days since the last new moon. */
  age: number;
  /** 0 = new, 0.5 = full, approaching 1 = new again. */
  phase: number;
  /** Lit fraction of the disc, 0..1. */
  illumination: number;
  percent: number;
  waxing: boolean;
  name: (typeof PHASE_NAMES)[number];
}

export function moonPhase(date: Date): MoonPhase {
  const days = (date.getTime() - REFERENCE_NEW_MOON) / DAY_MS;
  const age = ((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phase = age / SYNODIC_MONTH;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  return {
    age,
    phase,
    illumination,
    percent: Math.round(illumination * 100),
    waxing: phase < 0.5,
    name: PHASE_NAMES[Math.floor(phase * 8 + 0.5) % 8],
  };
}

/**
 * SVG path for the lit part of a disc centred at (c, c) with radius r.
 * Northern hemisphere: waxing is lit on the right, waning on the left.
 */
export function litPath({ illumination, waxing }: Pick<MoonPhase, "illumination" | "waxing">, c = 32, r = 26) {
  const top = `${c} ${c - r}`;
  const bottom = `${c} ${c + r}`;
  const limbSweep = waxing ? 1 : 0;
  const terminatorSweep = illumination < 0.5 ? 1 - limbSweep : limbSweep;
  const rx = Math.round(r * Math.abs(1 - 2 * illumination) * 10) / 10;
  return `M${top} A${r} ${r} 0 0 ${limbSweep} ${bottom} A${rx} ${r} 0 0 ${terminatorSweep} ${top} Z`;
}

/** Whole days until the next full moon (0 when it is full tonight). */
export function daysUntilFull({ age }: Pick<MoonPhase, "age">) {
  const half = SYNODIC_MONTH / 2;
  const days = (half - age + SYNODIC_MONTH) % SYNODIC_MONTH;
  // Within half a day either side of full counts as tonight.
  return days > SYNODIC_MONTH - 0.5 ? 0 : Math.round(days);
}

/** The footer tooltip line (DESIGN.md §9.8): "Waning Crescent · 13% Lit · Full Moon in 9 Days". */
export function moonTooltip(moon: MoonPhase) {
  const days = daysUntilFull(moon);
  const full = days === 0 ? "Full Moon Tonight" : `Full Moon in ${days} ${days === 1 ? "Day" : "Days"}`;
  return `${moon.name} · ${moon.percent}% Lit · ${full}`;
}
