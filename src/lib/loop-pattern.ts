import type { SampleName } from "@/lib/audio";

// Fixed preview loop for the Lab section (the editable sequencer ships in v1.5).
export const LOOP_BPM = 96;
export const STEPS = 16;

export const LOOP_ROWS: { name: string; sample: SampleName; steps: string }[] = [
  { name: "Kick", sample: "kick", steps: "1000001010000010" },
  { name: "K Snare", sample: "k-snare", steps: "0000100000001000" },
  { name: "PF Snare", sample: "pf-snare", steps: "0000000000000100" },
  { name: "Hi-Hat", sample: "hi-hat", steps: "1010101010101010" },
  { name: "Crash", sample: "crash-short", steps: "1000000000000000" },
];

/** "Kick on steps 1, 7, 9 and 15" */
export function describeRow(row: { name: string; steps: string }) {
  const on = [...row.steps].flatMap((c, i) => (c === "1" ? [i + 1] : []));
  const list = on.length > 1 ? `${on.slice(0, -1).join(", ")} and ${on.at(-1)}` : String(on[0]);
  return `${row.name} on step${on.length > 1 ? "s" : ""} ${list}`;
}
