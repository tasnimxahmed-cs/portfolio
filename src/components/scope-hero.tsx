import { site } from "#content";
import { TapToHear } from "@/components/tap-to-hear";
import { buttonVariants } from "@/components/ui/button";
import trace from "@/data/trace.json";

const W = 1200;
const H = 260;
const MID = H / 2;
const AMPLITUDE = { ch1: 100, ch2: 56 } as const;

function toPath(points: number[], amplitude: number) {
  const step = W / points.length;
  return points
    .map((v, i) => `${i ? "L" : "M"}${Math.round(i * step)} ${Math.round(MID - v * amplitude)}`)
    .join("");
}

const ch1 = trace.traces.find((t) => t.channel === "ch1")!;
const ch2 = trace.traces.find((t) => t.channel === "ch2")!;

export function ScopeHero() {
  const ch1Path = toPath(ch1.points, AMPLITUDE.ch1);
  const ch2Path = toPath(ch2.points, AMPLITUDE.ch2);

  return (
    <section id="top" aria-labelledby="hero-name">
      <div className="theme-dark relative border-y border-scope-edge bg-scope">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="block h-[clamp(220px,30vw,380px)] w-full"
          role="img"
          aria-label={`Oscilloscope trace of Tasnim's own ${ch1.label.toLowerCase()} and ${ch2.label.toLowerCase()} beatbox samples`}
        >
          <defs>
            <pattern id="scope-grid" width="60" height="26" patternUnits="userSpaceOnUse">
              <path d="M60 0H0V26" fill="none" stroke="var(--color-grid)" strokeWidth="1" />
            </pattern>
            <filter id="scope-glow" x="-5%" y="-30%" width="110%" height="160%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <rect width={W} height={H} fill="url(#scope-grid)" />
          <line x1="0" y1={MID} x2={W} y2={MID} stroke="var(--color-scope-axis)" />
          <path
            d={ch2Path}
            fill="none"
            stroke="var(--color-ch2)"
            strokeWidth="1.25"
            opacity="0.6"
            vectorEffect="non-scaling-stroke"
          />
          <g id="scope-ch1" className="scope-draw">
            <path
              d={ch1Path}
              fill="none"
              stroke="var(--color-ch1)"
              strokeWidth="8"
              opacity="0.35"
              filter="url(#scope-glow)"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={ch1Path}
              fill="none"
              stroke="var(--color-ch1-glow)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>
        <div className="wrap label pointer-events-none absolute inset-x-0 top-4 flex justify-between gap-3 text-muted">
          <span>
            <span className="text-ch1">● CH1</span> {ch1.label} · My Voice
          </span>
          <span>
            {ch1.sampleRate / 1000} kHz · {ch1.windowMs} ms
          </span>
        </div>
        <div className="wrap label absolute inset-x-0 bottom-4 flex items-center justify-between gap-3 text-muted">
          <span>
            <span className="text-ch2">● CH2</span> {ch2.label}
          </span>
          <TapToHear sample="kick" durationMs={ch1.windowMs} />
        </div>
      </div>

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
          <li className="chip text-ch1">● {site.statusChip}</li>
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
