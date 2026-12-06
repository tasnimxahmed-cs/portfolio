import { scroll } from "motion";

// DESIGN.md §9.2: while scrolling past the hero, the graticule moves at 0.15×
// scroll and the traces at 0.08×, and the scope dims to 40% by 70vh.
// Transform and opacity only; nothing runs once the hero is out of view.
// Fine pointers only (index.ts): on phones the SVG repaint costs more than the
// effect is worth.

const VIEWBOX_HEIGHT = 260;

export function mount() {
  const root = document.querySelector<HTMLElement>("#top .scope-root");
  const svg = root?.querySelector("svg");
  const grid = svg?.querySelector<SVGElement>(".scope-grid");
  const traces = svg?.querySelector<SVGElement>(".scope-traces");
  if (!root || !svg || !grid || !traces) return () => {};

  // CSS px on an SVG child are user units; the viewBox is stretched to the box.
  // Measured on resize, never inside the scroll callback (no forced layout).
  let unitsPerPx = 1;
  let limit = 0;
  const measure = () => {
    unitsPerPx = VIEWBOX_HEIGHT / svg.clientHeight;
    limit = root.offsetTop + root.offsetHeight;
  };
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(svg);

  let last = -1;
  const stop = scroll((_progress: number, info: { y: { current: number } }) => {
    const y = Math.max(0, info.y.current);
    const clamped = Math.min(y, limit);
    if (clamped === last) return;
    last = clamped;
    grid.style.transform = `translateY(${(clamped * 0.15 * unitsPerPx).toFixed(2)}px)`;
    traces.style.transform = `translateY(${(clamped * 0.08 * unitsPerPx).toFixed(2)}px)`;
    root.style.opacity = String(1 - 0.6 * Math.min(1, clamped / (window.innerHeight * 0.7)));
  });

  return () => {
    stop();
    resize.disconnect();
    grid.style.transform = traces.style.transform = root.style.opacity = "";
  };
}
