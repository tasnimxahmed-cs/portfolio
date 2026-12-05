import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { site } from "#content";
import trace from "@/data/trace.json";

export const alt = `${site.name}: ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontFile = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

// Read at module scope (the documented pattern) so the image is generated at build time.
const display = await fontFile("space-grotesk", "space-grotesk-latin-700-normal.woff");
const mono = await fontFile("jetbrains-mono", "jetbrains-mono-latin-500-normal.woff");

function tracePath(points: number[], width: number, mid: number, amplitude: number) {
  const step = width / points.length;
  return points.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${(mid - v * amplitude).toFixed(1)}`).join("");
}

// Generated at build time. Colors are DESIGN.md dark tokens (Satori has no CSS variables).
export default async function OpengraphImage() {
  const ch1 = trace.traces.find((t) => t.channel === "ch1")!;
  const ch2 = trace.traces.find((t) => t.channel === "ch2")!;
  const kick = tracePath(ch1.points, 1200, 150, 105);
  const snare = tracePath(ch2.points, 1200, 150, 58);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#05080A", color: "#EAF4F1" }}>
        <div style={{ display: "flex", position: "relative", height: 300, background: "#060B0D", borderBottom: "1px solid #111B1F" }}>
          <svg width="1200" height="300" viewBox="0 0 1200 300">
            <line x1="0" y1="150" x2="1200" y2="150" stroke="#16252A" strokeWidth="1" />
            <path d={snare} fill="none" stroke="#F5B94A" strokeWidth="1.5" opacity="0.6" />
            <path d={kick} fill="none" stroke="#6EF5C2" strokeWidth="10" opacity="0.18" />
            <path d={kick} fill="none" stroke="#B9FBE2" strokeWidth="2.5" />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "44px 64px", gap: 18 }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, letterSpacing: 2, textTransform: "uppercase" }}>
            <span style={{ color: "#6EF5C2" }}>CH1 Software</span>
            <span style={{ color: "#93A6A0", padding: "0 18px" }}>·</span>
            <span style={{ color: "#F5B94A" }}>CH2 A Cappella</span>
          </div>
          <div style={{ fontFamily: "Display", fontSize: 104, lineHeight: 0.95, letterSpacing: -4 }}>{site.name}</div>
          <div style={{ fontFamily: "Mono", fontSize: 24, color: "#BFD0CA", letterSpacing: 1 }}>{site.role}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Display", data: display, weight: 700, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
