import { alreadyVisible, loop, onceInView } from "./shared";

// DESIGN.md §9.5: section headings "decode" once on entering, characters
// resolving left to right from 01/<>_ over 350 ms. The real heading text stays
// in the DOM throughout; the scramble is an aria-hidden overlay that is
// removed when it finishes.

const GLYPHS = "01/<>_";
const DURATION = 350;

function decode(el: HTMLElement) {
  const text = el.textContent ?? "";
  const overlay = document.createElement("span");
  overlay.setAttribute("aria-hidden", "true");
  overlay.className = "decode-overlay";
  el.classList.add("is-decoding");
  el.append(overlay);
  let start = 0;
  return loop((now) => {
    start ||= now;
    const t = Math.min(1, (now - start) / DURATION);
    const resolved = Math.floor(t * text.length);
    let out = text.slice(0, resolved);
    for (let i = resolved; i < text.length; i++) {
      out += /\s/.test(text[i]) ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    overlay.textContent = out;
    if (t < 1) return true;
    overlay.remove();
    el.classList.remove("is-decoding");
    return false;
  });
}

export function mount() {
  const running = new Set<() => void>();
  const targets = [...document.querySelectorAll<HTMLElement>("[data-decode]")].filter((el) => !alreadyVisible(el));
  const stopObserving = onceInView(targets, (el) => running.add(decode(el)));
  return () => {
    stopObserving();
    for (const stop of running) stop();
    for (const el of document.querySelectorAll(".is-decoding")) el.classList.remove("is-decoding");
    for (const el of document.querySelectorAll(".decode-overlay")) el.remove();
  };
}
