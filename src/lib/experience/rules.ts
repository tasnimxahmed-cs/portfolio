import { alreadyVisible, onceInView } from "./shared";

// DESIGN.md §9.5: mission log top rules draw left to right (400 ms, 60 ms
// stagger). The rules are drawn by default; only ones still below the fold
// when this runs are reset, so nothing on screen ever disappears.

const STAGGER = 60;

export function mount() {
  const pending = [...document.querySelectorAll<HTMLElement>("[data-rule]")].filter((el) => !alreadyVisible(el));
  for (const el of pending) el.dataset.rule = "pending";
  const stop = onceInView(pending, (el, i) => {
    el.style.setProperty("--rule-delay", `${i * STAGGER}ms`);
    el.dataset.rule = "drawn";
  });
  return () => {
    stop();
    for (const el of pending) el.dataset.rule = "";
  };
}
