import { animate, scroll } from "motion";

// DESIGN.md §9.3 signal thread. At ≥ 1280px a 1px trace runs down the left
// gutter, drawing as you scroll, with a wave blip, a node dot and a mono label
// at each section start; a node lights and pulses once when its section's top
// crosses the middle of the viewport. CH1 in software sections, CH2 in music,
// cross-fading at the boundary. Under 1280px: a 2px progress hairline at the
// top of the viewport in the current section's channel color instead.
// Calm: the thread renders fully drawn and still; no hairline.

const SVG_NS = "http://www.w3.org/2000/svg";
const WIDE = "(min-width: 1280px)";
const X = 20; // thread x inside its 40px-wide column
const BLIP = 18; // half-height of the wave blip at each node

interface Node {
  el: HTMLElement;
  y: number;
  channel: "ch1" | "ch2";
  label: string;
}

const color = (channel: string) => `var(--color-${channel === "ch2" ? "ch2" : "ch1"})`;
const svgEl = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

function sections(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>("[data-thread]")];
}

function mountThread(calm: boolean) {
  const svg = svgEl("svg", { "aria-hidden": "true", class: "signal-thread" });
  const defs = svgEl("defs");
  const gradient = svgEl("linearGradient", { id: "thread-color", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0 });
  defs.append(gradient);
  const base = svgEl("path", { class: "signal-thread-base", fill: "none" });
  const live = svgEl("path", { class: "signal-thread-live", fill: "none", stroke: "url(#thread-color)", pathLength: 1 });
  const marks = svgEl("g");
  svg.append(defs, base, live, marks);
  document.body.append(svg);

  let nodes: Node[] = [];
  let top = 0;
  let bottom = 0;

  const layout = () => {
    const scrollY = window.scrollY;
    nodes = sections().map((el) => ({
      el,
      y: el.getBoundingClientRect().top + scrollY,
      channel: el.dataset.channel === "ch2" ? "ch2" : "ch1",
      label: el.dataset.thread ?? "",
    }));
    if (!nodes.length) return;
    const last = nodes[nodes.length - 1].el;
    top = nodes[0].y;
    bottom = last.getBoundingClientRect().bottom + scrollY;
    const gutter = (document.documentElement.clientWidth - 1200) / 2;
    svg.style.left = `${Math.max(0, gutter / 2 - X)}px`;
    svg.style.top = "0px";
    svg.setAttribute("width", "40");
    svg.setAttribute("height", String(Math.ceil(bottom)));

    // Path: straight down, with a decaying sine blip at each section start.
    let d = `M${X} ${top - BLIP}`;
    for (const n of nodes) {
      d += `V${(n.y - BLIP).toFixed(1)}`;
      for (let i = 1; i <= 24; i++) {
        const t = i / 24;
        d += `L${(X + 6 * Math.sin(t * Math.PI * 3) * (1 - t)).toFixed(1)} ${(n.y - BLIP + t * BLIP * 2).toFixed(1)}`;
      }
    }
    d += `V${bottom.toFixed(1)}`;
    base.setAttribute("d", d);
    live.setAttribute("d", d);

    // Channel color, cross-fading over 80px at each boundary.
    gradient.setAttribute("y1", String(top));
    gradient.setAttribute("y2", String(bottom));
    gradient.replaceChildren();
    const span = bottom - top || 1;
    nodes.forEach((n, i) => {
      const at = (y: number) => Math.min(1, Math.max(0, (y - top) / span)).toFixed(4);
      if (i > 0 && nodes[i - 1].channel !== n.channel) {
        gradient.append(svgEl("stop", { offset: at(n.y - 40), "stop-color": color(nodes[i - 1].channel) }));
      }
      gradient.append(svgEl("stop", { offset: at(i > 0 && nodes[i - 1].channel !== n.channel ? n.y + 40 : n.y), "stop-color": color(n.channel) }));
    });

    // Node dots and labels.
    marks.replaceChildren();
    for (const n of nodes) {
      const g = svgEl("g", { class: "signal-node", "data-channel": n.channel, transform: `translate(${X} ${n.y.toFixed(1)})` });
      g.append(svgEl("circle", { class: "signal-node-ring", r: 4 }));
      g.append(svgEl("circle", { class: "signal-node-dot", r: 4 }));
      const text = svgEl("text", { class: "signal-node-label", transform: "rotate(-90) translate(14 -10)" });
      text.textContent = n.label;
      g.append(text);
      marks.append(g);
    }
  };
  layout();

  const resize = new ResizeObserver(() => layout());
  resize.observe(document.body);

  const lit = new Set<HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || lit.has(e.target as HTMLElement)) continue;
        lit.add(e.target as HTMLElement);
        const i = nodes.findIndex((n) => n.el === e.target);
        marks.children[i]?.classList.add("is-lit");
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const el of sections()) io.observe(el);

  let stopScroll = () => {};
  if (calm) {
    live.style.strokeDashoffset = "0";
  } else {
    // The drawn head follows the middle of the viewport.
    stopScroll = scroll((_p: number, info: { y: { current: number } }) => {
      const head = info.y.current + window.innerHeight / 2;
      const progress = Math.min(1, Math.max(0, (head - top) / (bottom - top || 1)));
      live.style.strokeDashoffset = String(1 - progress);
    });
  }

  return () => {
    stopScroll();
    io.disconnect();
    resize.disconnect();
    svg.remove();
  };
}

function mountHairline() {
  const bar = document.createElement("div");
  bar.className = "signal-hairline";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const stopScroll = scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) bar.dataset.channel = (e.target as HTMLElement).dataset.channel ?? "ch1";
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const el of sections()) io.observe(el);
  return () => {
    stopScroll();
    io.disconnect();
    bar.remove();
  };
}

export function mount({ calm }: { calm: boolean }) {
  const wide = matchMedia(WIDE);
  let current: () => void = () => {};
  const apply = () => {
    current();
    current = wide.matches ? mountThread(calm) : calm ? () => {} : mountHairline();
  };
  apply();
  wide.addEventListener("change", apply);
  return () => {
    wide.removeEventListener("change", apply);
    current();
  };
}
