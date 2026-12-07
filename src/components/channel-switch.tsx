import trace from "@/data/trace.json";

// DESIGN.md §9.5 channel switch band, between the Mission Log and Music
// (copy: docs/content.md "Channel switch band"). As the band scrolls through,
// a mint square wave cross-fades through a mixed shape into an amber voice
// waveform drawn from the k-snare sample, and the backdrop glow, label and
// selection color go from CH1 to CH2. All of it is CSS on the band's view()
// timeline (globals.css); without scroll timelines, and under Calm, the band
// shows its final amber state.

const W = 1200;
const H = 240;
const MID = H / 2;
const N = 300;
const CYCLES = 7;

const voice = trace.traces.find((t) => t.file === "K SNARE.wav")!.points;

const square = (t: number) => (Math.floor(t * CYCLES * 2) % 2 === 0 ? 0.62 : -0.62);
const at = (points: number[], t: number) => points[Math.min(points.length - 1, Math.round(t * (points.length - 1)))];

function toPath(sample: (t: number) => number, amplitude: number) {
  let d = "";
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    d += `${i ? "L" : "M"}${Math.round(t * W * 10) / 10} ${Math.round(MID - sample(t) * amplitude)}`;
  }
  return d;
}

/** The square wave with true vertical edges, one horizontal run per half-cycle. */
function squarePath(amplitude: number) {
  const half = W / (CYCLES * 2);
  let d = "";
  for (let k = 0; k < CYCLES * 2; k++) {
    const y = Math.round(MID - square((k + 0.5) / (CYCLES * 2)) * amplitude);
    d += `${k ? "L" : "M"}${Math.round(k * half)} ${y}L${Math.round((k + 1) * half)} ${y}`;
  }
  return d;
}

const AMPLITUDE = 92;
const paths = {
  square: squarePath(AMPLITUDE),
  mix: toPath((t) => 0.5 * square(t) + 0.5 * at(voice, t), AMPLITUDE),
  voice: toPath((t) => at(voice, t), AMPLITUDE),
};

function Layer({ name, d }: { name: keyof typeof paths; d: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={`band-wave band-${name} absolute inset-0 block size-full`}>
      <path d={d} fill="none" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ChannelSwitch({ label, title, body }: { label: string; title: string; body: string }) {
  return (
    <section id="switch" aria-labelledby="switch-title" className="channel-band">
      <div className="channel-band-inner">
        <div className="wrap flex flex-col items-center gap-4 text-center">
          <p className="channel-band-label label">{label}</p>
          <h2 id="switch-title" className="font-display text-[clamp(40px,6vw,56px)] leading-[1.02] font-bold tracking-[-0.03em]">
            {title}
          </h2>
          <p className="max-w-[540px] text-body-lg text-text-2">{body}</p>
        </div>
        <div aria-hidden="true" className="relative h-[clamp(140px,20vw,240px)] w-full">
          <Layer name="square" d={paths.square} />
          <Layer name="mix" d={paths.mix} />
          <Layer name="voice" d={paths.voice} />
        </div>
      </div>
    </section>
  );
}
