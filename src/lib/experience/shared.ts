// Small helpers shared by the Experience Layer modules.

/** DESIGN.md --ease-out, cubic-bezier(0.23, 1, 0.32, 1), as a JS curve for rAF loops. */
export function easeOut(t: number) {
  // Close numeric match for the strong ease-out token (quint).
  return 1 - Math.pow(1 - t, 5);
}

/** True when the element's top is already inside the viewport (then effects leave it as is). */
export function alreadyVisible(el: Element) {
  const box = el.getBoundingClientRect();
  return box.top < window.innerHeight && box.bottom > 0;
}

/** Calls `onEnter` once per element as it scrolls into view. Returns the teardown. */
export function onceInView(
  elements: Iterable<Element>,
  onEnter: (el: HTMLElement, index: number) => void,
  rootMargin = "0px 0px -10% 0px",
) {
  const io = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .forEach((el, i) => {
          io.unobserve(el);
          onEnter(el, i);
        });
    },
    { rootMargin },
  );
  for (const el of elements) io.observe(el);
  return () => io.disconnect();
}

/** A rAF loop that stops itself while the tab is hidden. `frame` returns false to finish. */
export function loop(frame: (now: number) => boolean) {
  let id = 0;
  let stopped = false;
  const stop = () => {
    stopped = true;
    cancelAnimationFrame(id);
    document.removeEventListener("visibilitychange", onVisibility);
  };
  const tick = (now: number) => {
    if (stopped) return;
    if (frame(now) === false) return stop();
    id = requestAnimationFrame(tick);
  };
  const onVisibility = () => {
    cancelAnimationFrame(id);
    if (!document.hidden && !stopped) id = requestAnimationFrame(tick);
  };
  document.addEventListener("visibilitychange", onVisibility);
  id = requestAnimationFrame(tick);
  return stop;
}
