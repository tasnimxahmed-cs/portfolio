// DESIGN.md §9.8: a hand over an EQ. Bars within ±6 of the pointer rise up to
// 1.6× with a smooth falloff and settle back on leave. It writes --lift on each
// bar (the CSS multiplies it into scaleY); live audio takes over while playing.

const REACH = 6;
const MAX = 0.6;

/** Lift for a bar `distance` bars away from the pointer: 1.6 at 0, 1 beyond ±REACH. */
export function liftAt(distance: number) {
  const d = Math.abs(distance);
  if (d > REACH) return 1;
  const t = 1 - d / (REACH + 1);
  return 1 + MAX * t * t;
}

export function mount() {
  const spectra = [...document.querySelectorAll<HTMLElement>("[data-spectrum]")];
  const offs: (() => void)[] = [];

  for (const spectrum of spectra) {
    const bars = [...spectrum.children] as HTMLElement[];
    let frame = 0;
    let x = 0;

    const clear = () => {
      for (const bar of bars) bar.style.removeProperty("--lift");
    };
    const write = () => {
      frame = 0;
      if (document.documentElement.dataset.pulsing !== undefined) return clear();
      const box = spectrum.getBoundingClientRect();
      const at = ((x - box.left) / box.width) * bars.length - 0.5;
      bars.forEach((bar, i) => {
        const lift = liftAt(i - at);
        if (lift === 1) bar.style.removeProperty("--lift");
        else bar.style.setProperty("--lift", lift.toFixed(3));
      });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      spectrum.dataset.eq = "";
      x = e.clientX;
      if (!frame) frame = requestAnimationFrame(write);
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      clear();
    };

    spectrum.addEventListener("pointermove", onMove, { passive: true });
    spectrum.addEventListener("pointerleave", onLeave);
    offs.push(() => {
      onLeave();
      delete spectrum.dataset.eq;
      spectrum.removeEventListener("pointermove", onMove);
      spectrum.removeEventListener("pointerleave", onLeave);
    });
  }

  return () => {
    for (const off of offs) off();
  };
}
