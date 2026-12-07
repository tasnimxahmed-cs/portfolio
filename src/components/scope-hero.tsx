import { site } from "#content";
import { ScopeLive } from "@/components/scope-live";
import { buttonVariants } from "@/components/ui/button";
import trace from "@/data/trace.json";

// DESIGN.md §9.3. The scope draws one CH1 trace: about one beat of Tas's
// 2-bar beatbox phrase (src/data/trace.json, from `pnpm phrase && pnpm trace`).
//
// Layers, back to front, all absolutely filling the band:
// - grid: graticule, center line and boot line (taller than the band, so the
//   scroll-linked drift never shows an edge)
// - trace: a 2×-wide SVG holding four copies of the excerpt; sliding it one
//   copy left every 4 s is a seamless "breathing" drift. HTML wrappers carry
//   every animation (drift, boot draw, exit collapse), so they stay on the
//   compositor and the blurred path is painted once.
// - probe: the same path in the glow color, clipped to ±40px around the pointer.
// - canvas: the live analyser waveform while the phrase plays (scope-live.tsx).

const W = 1200; // viewBox width of the band
const H = 260;
const MID = H / 2;
const AMPLITUDE = 80;
const COPIES = 4; // over 2W, so one copy is half the band
const PERIOD = (2 * W) / COPIES;

const { phrase } = trace;

function tiledPath(points: number[]) {
  const step = PERIOD / (points.length - 1);
  const parts: string[] = [];
  for (let copy = 0; copy < COPIES; copy++) {
    points.forEach((v, i) => {
      // Each copy's first point repeats the previous copy's last (both are 0), so skip it.
      if (copy > 0 && i === 0) return;
      const x = Math.round((copy * PERIOD + i * step) * 10) / 10;
      parts.push(`${parts.length ? "L" : "M"}${x} ${Math.round(MID - v * AMPLITUDE)}`);
    });
  }
  return parts.join("");
}

const linePath = tiledPath(phrase.points);

function TraceLayer({ probe = false }: { probe?: boolean }) {
  return (
    <div className="scope-drift">
      <svg viewBox={`0 0 ${2 * W} ${H}`} preserveAspectRatio="none" className="block size-full overflow-visible">
        {probe ? (
          <>
            <use href="#scope-line" stroke="var(--color-ch1-glow)" strokeWidth="10" opacity="0.45" filter="url(#scope-glow)" />
            <use href="#scope-line" stroke="var(--color-ch1-glow)" strokeWidth="2.5" />
          </>
        ) : (
          <>
            <defs>
              <filter id="scope-glow" x="-5%" y="-30%" width="110%" height="160%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
              <path id="scope-line" d={linePath} fill="none" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </defs>
            <use href="#scope-line" stroke="var(--color-ch1)" strokeWidth="8" opacity="0.35" filter="url(#scope-glow)" />
            <use href="#scope-line" stroke="var(--color-ch1)" strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  );
}

export function ScopeHero() {
  return (
    <section id="top" aria-labelledby="hero-name">
      <ScopeLive points={phrase.points} windowMs={phrase.windowMs} copiesInView={COPIES / 2}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${W} ${H * 1.3}`}
          preserveAspectRatio="none"
          className="scope-grid absolute inset-x-0 top-0 block h-[130%] w-full"
        >
          <defs>
            <pattern id="scope-grid" width="60" height="26" patternUnits="userSpaceOnUse">
              <path d="M60 0H0V26" fill="none" stroke="var(--color-grid)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect className="scope-graticule" width={W} height={H * 1.3} fill="url(#scope-grid)" />
          <line x1="0" y1={MID} x2={W} y2={MID} stroke="var(--color-scope-axis)" vectorEffect="non-scaling-stroke" />
          {/* Boot only (first home visit per session): a bright line grows from the center. */}
          <line
            className="scope-boot-line"
            x1="0"
            y1={MID}
            x2={W}
            y2={MID}
            stroke="var(--color-ch1-glow)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          className="scope-trace scope-static absolute inset-0 overflow-hidden"
          role="img"
          aria-label="Oscilloscope trace of one beat from a beatbox phrase made from Tasnim's own samples"
        >
          <TraceLayer />
        </div>
        <div aria-hidden="true" className="scope-trace scope-probe-trace absolute inset-0 overflow-hidden">
          <TraceLayer probe />
        </div>
        <div className="wrap label pointer-events-none absolute inset-x-0 top-4 flex justify-between gap-3 text-muted">
          <span>
            <span aria-hidden="true" className="text-ch1">●</span> Signal · My Voice
          </span>
          <span>{phrase.sampleRate / 1000}&nbsp;kHz</span>
        </div>
      </ScopeLive>

      <div className="wrap flex flex-col items-center gap-[22px] pt-16 pb-18 text-center md:pb-26">
        <p className="label text-muted">
          <span className="text-ch1">CH1 Software</span>
          <span aria-hidden="true">{"   ·   "}</span>
          <span className="sr-only">, </span>
          <span className="text-ch2">CH2 A Cappella</span>
        </p>
        <h1 id="hero-name" className="text-display" translate="no">
          {site.name}
        </h1>
        <p className="max-w-[620px] text-body-lg text-text-2">{site.tagline}</p>
        <ul className="flex flex-wrap justify-center gap-2" aria-label="Quick Facts">
          <li className="chip">{site.pronouns}</li>
          <li className="chip">{site.educationChip}</li>
          <li className="chip text-ch1">
            <span aria-hidden="true">●</span> {site.statusChip}
          </li>
        </ul>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <a href="#work" className={buttonVariants()}>
            See My Work
          </a>
          <a href={site.resume} className={buttonVariants({ variant: "secondary" })}>
            Resume
          </a>
        </div>
      </div>
    </section>
  );
}
