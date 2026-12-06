import { type Arrangement, arrangements, arrangementsPage } from "#content";

export const sortedArrangements = [...arrangements].sort((a, b) => a.order - b.order);

export function findArrangement(slug: string) {
  return sortedArrangements.find((a) => a.slug === slug);
}

/** The structured voicing for a song ("default" means Tas's default voicing). */
export function voicingOf(a: Arrangement) {
  return a.voicing === "default" ? arrangementsPage.defaultVoicing : a.voicing;
}

const list = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** "Solo · S · Mz · A · T · Bar · B · VP" plus "Divisi in S, Mz, A and T". */
export function voicingLabel(a: Arrangement) {
  const parts = voicingOf(a);
  const divisi = parts.filter((p) => p.divisi).map((p) => p.abbr);
  return {
    short: parts.map((p) => p.abbr).join(" · "),
    divisi: divisi.length ? `Divisi in ${list(divisi)}` : undefined,
  };
}

/** 14 decorative bar heights for a catalog card (Arrangements.dc.html). */
export function coverBars(order: number) {
  const seed = 0.3 + (order - 1) * 1.3;
  return Array.from({ length: 14 }, (_, i) => `${(20 + 75 * Math.abs(Math.sin(i * 0.6 + seed)) * Math.exp(-i / 18)).toFixed(0)}%`);
}

/** Decorative demo waveform, 300×36 (catalog) — the real 30 s snippet is a TODO. */
export function demoWave(order: number, width = 300, height = 36) {
  const seed = 0.3 + (order - 1) * 1.3;
  const mid = height / 2;
  let d = "";
  for (let i = 0; i <= 150; i++) {
    const y = mid - (mid - 4) * Math.sin(i * 0.35 + seed) * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.05 + seed)));
    d += `${i ? "L" : "M"}${((i * width) / 150).toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
