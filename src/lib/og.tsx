import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import trace from "@/data/trace.json";

// Shared Open Graph card: the two-channel scope band over a label, a title and
// a subtitle. Generated at build time. Colors are DESIGN.md dark tokens
// (Satori has no CSS variables).

export const OG_SIZE = { width: 1200, height: 630 };

const fontFile = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

// Read at module scope (the documented pattern) so images are generated at build time.
const display = await fontFile("space-grotesk", "space-grotesk-latin-700-normal.woff");
const mono = await fontFile("jetbrains-mono", "jetbrains-mono-latin-500-normal.woff");

function tracePath(points: number[], width: number, mid: number, amplitude: number) {
  const step = width / points.length;
  return points.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${(mid - v * amplitude).toFixed(1)}`).join("");
}

const COLOR = { ch1: "#6EF5C2", ch2: "#F5B94A", muted: "#93A6A0" };

export interface OgCard {
  /** Mono label segments, each in its channel color. */
  label: { text: string; channel: "ch1" | "ch2" }[];
  title: string;
  subtitle: string;
  /** Which trace leads (drawn bright). */
  lead?: "ch1" | "ch2";
}

export function renderOg({ label, title, subtitle, lead = "ch1" }: OgCard) {
  const ch1 = trace.traces.find((t) => t.channel === "ch1")!;
  const ch2 = trace.traces.find((t) => t.channel === "ch2")!;
  const kick = tracePath(ch1.points, 1200, 150, 105);
  const snare = tracePath(ch2.points, 1200, 150, lead === "ch2" ? 90 : 58);
  const [front, back] = lead === "ch2" ? [snare, kick] : [kick, snare];
  const glow = lead === "ch2" ? COLOR.ch2 : COLOR.ch1;
  const core = lead === "ch2" ? "#FBD891" : "#B9FBE2";
  const backColor = lead === "ch2" ? COLOR.ch1 : COLOR.ch2;
  const titleSize = title.length > 24 ? 80 : 104;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#05080A", color: "#EAF4F1" }}>
        <div style={{ display: "flex", position: "relative", height: 300, background: "#060B0D", borderBottom: "1px solid #111B1F" }}>
          <svg width="1200" height="300" viewBox="0 0 1200 300">
            <line x1="0" y1="150" x2="1200" y2="150" stroke="#16252A" strokeWidth="1" />
            <path d={back} fill="none" stroke={backColor} strokeWidth="1.5" opacity="0.6" />
            <path d={front} fill="none" stroke={glow} strokeWidth="10" opacity="0.18" />
            <path d={front} fill="none" stroke={core} strokeWidth="2.5" />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "44px 64px", gap: 18 }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, letterSpacing: 2, textTransform: "uppercase" }}>
            {label.map((part, i) => (
              <span key={part.text} style={{ display: "flex" }}>
                {i > 0 ? <span style={{ color: COLOR.muted, padding: "0 18px" }}>·</span> : null}
                <span style={{ color: COLOR[part.channel] }}>{part.text}</span>
              </span>
            ))}
          </div>
          <div style={{ fontFamily: "Display", fontSize: titleSize, lineHeight: 0.95, letterSpacing: -4 }}>{title}</div>
          <div style={{ fontFamily: "Mono", fontSize: 24, color: "#BFD0CA", letterSpacing: 1 }}>{subtitle}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Display", data: display, weight: 700, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
