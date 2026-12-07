import { analysers, isBusy, onPlay } from "@/lib/audio";

import { loop } from "./shared";

// Loaded only while sound is on (after the visitor turns it on).
// DESIGN.md §9.7: while audio plays, the analyser's RMS is written to --pulse
// on the logo, scope and Sound pill (0 otherwise), and the music spectrum bars
// follow the live frequency data. Off under Calm.

const TAIL_S = 0.4;

function mountPulse() {
  const root = document.documentElement;
  const spectrum = document.querySelector<HTMLElement>("[data-spectrum]");
  const bars = spectrum ? [...spectrum.children].filter((el): el is HTMLElement => el instanceof HTMLElement) : [];
  let spectrumVisible = false;
  const io = spectrum
    ? new IntersectionObserver(([e]) => (spectrumVisible = !!e?.isIntersecting))
    : undefined;
  if (spectrum) io!.observe(spectrum);

  const targets = [...document.querySelectorAll<HTMLElement>(".logo-mark, .scope-root, .sound-pill")];
  const setPulse = (value: string) => {
    for (const el of targets) el.style.setProperty("--pulse", value);
  };

  let stopLoop: (() => void) | undefined;
  let level = 0;
  const time = new Float32Array(2048);
  let freq: Uint8Array<ArrayBuffer> | undefined;

  const reset = () => {
    setPulse("0");
    delete root.dataset.pulsing;
    for (const bar of bars) bar.style.transform = bar.dataset.level ? `scaleY(${bar.dataset.level})` : "";
    level = 0;
  };

  const start = () => {
    if (stopLoop) return;
    root.dataset.pulsing = "";
    const nodes = analysers();
    freq ??= new Uint8Array(nodes.ch2.frequencyBinCount);
    stopLoop = loop(() => {
      let sum = 0;
      for (const analyser of [nodes.ch1, nodes.ch2]) {
        analyser.getFloatTimeDomainData(time);
        for (let i = 0; i < time.length; i++) sum += time[i] * time[i];
      }
      const rms = Math.sqrt(sum / (time.length * 2));
      level += (Math.min(1, rms * 4) - level) * 0.35;
      setPulse(level.toFixed(3));

      if (spectrumVisible && bars.length && freq) {
        nodes.ch2.getByteFrequencyData(freq);
        const step = Math.floor(freq.length / 2 / bars.length) || 1;
        bars.forEach((bar, i) => {
          const v = freq![i * step] / 255;
          bar.style.transform = `scaleY(${Math.max(0.06, v).toFixed(3)})`;
        });
      }

      if (isBusy(TAIL_S)) return true;
      stopLoop = undefined;
      reset();
      return false;
    });
  };

  const off = onPlay(start);
  return () => {
    off();
    stopLoop?.();
    stopLoop = undefined;
    io?.disconnect();
    reset();
  };
}

export function mountSoundFx({ pulse }: { pulse: boolean }) {
  return pulse ? mountPulse() : () => {};
}
