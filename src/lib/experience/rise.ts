import { alreadyVisible, onceInView } from "./shared";

// DESIGN.md §9.5: the music section's spectrum bars rise once to their static
// heights as they enter (staggered scaleY, 400 ms in total; the CSS does the
// motion). Bars already on screen when this runs are left alone, so nothing
// visible ever drops and re-rises.

export function mount() {
  const spectra = [...document.querySelectorAll<HTMLElement>("[data-spectrum]")].filter((el) => !alreadyVisible(el));
  for (const el of spectra) el.dataset.rise = "pending";
  const stop = onceInView(spectra, (el) => (el.dataset.rise = "up"), "0px");
  return () => {
    stop();
    for (const el of spectra) delete el.dataset.rise;
  };
}
