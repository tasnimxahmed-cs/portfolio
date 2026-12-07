import { alreadyVisible, easeOut, loop, onceInView } from "./shared";

// DESIGN.md §9.5: stats count up once (900 ms, ease-out) with tabular numbers
// and a reserved width, so nothing shifts. "~$300 → ~$1k" counts the first
// value, draws the arrow, then shows the second value. The counting element is
// aria-hidden (each stat has its full value in screen-reader text), and the
// original text is restored at the end.

const DURATION = 900;
const NUMBER = /^(\D*?)(\d[\d,]*)(.*)$/;

function count(el: HTMLElement, value: string, ms: number, done: () => void) {
  const match = NUMBER.exec(value);
  if (!match) {
    el.textContent = value;
    done();
    return () => {};
  }
  const [, prefix, digits, suffix] = match;
  const target = Number(digits.replace(/,/g, ""));
  let start = 0;
  return loop((now) => {
    start ||= now;
    const t = Math.min(1, (now - start) / ms);
    el.textContent = `${prefix}${Math.round(target * easeOut(t)).toLocaleString("en-US")}${suffix}`;
    if (t < 1) return true;
    el.textContent = value;
    done();
    return false;
  });
}

function animate(el: HTMLElement) {
  const original = el.textContent ?? "";
  el.style.display = "inline-block";
  el.style.minWidth = `${el.getBoundingClientRect().width}px`;
  const restore = () => {
    el.textContent = original;
    el.style.display = el.style.minWidth = "";
  };
  const [first, second] = original.split("→").map((s) => s.trim());
  if (!second) {
    const stop = count(el, original, DURATION, restore);
    // Stopped early (Calm, or leaving the page): never leave a half-counted number.
    return () => {
      stop();
      restore();
    };
  }

  // Two values: count the first, draw the arrow, then show the second.
  el.textContent = "";
  const a = document.createElement("span");
  const arrow = document.createElement("span");
  const b = document.createElement("span");
  arrow.textContent = " → ";
  b.textContent = second;
  arrow.style.display = b.style.display = "inline-block";
  arrow.style.clipPath = "inset(0 100% 0 0)";
  b.style.opacity = "0";
  el.append(a, arrow, b);
  const stops: (() => void)[] = [];
  stops.push(
    count(a, first, DURATION * 0.6, () => {
      const draw = arrow.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
        duration: 180,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        fill: "forwards",
      });
      draw.onfinish = () => {
        const show = b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out", fill: "forwards" });
        show.onfinish = restore;
      };
      stops.push(() => draw.cancel());
    }),
  );
  return () => {
    for (const stop of stops) stop();
    restore();
  };
}

export function mount() {
  const running = new Set<() => void>();
  const targets = [...document.querySelectorAll<HTMLElement>("[data-countup]")].filter((el) => !alreadyVisible(el));
  // Start on the first visible pixel: waiting longer would show the final value
  // first and then restart the count, a change after the stat has appeared.
  const stopObserving = onceInView(targets, (el) => running.add(animate(el)), "0px");
  return () => {
    stopObserving();
    for (const stop of running) stop();
  };
}
