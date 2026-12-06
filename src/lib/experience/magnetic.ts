import { animate } from "motion";

// DESIGN.md §9.5: on fine pointers, primary buttons are magnetic: a spring
// pull toward the pointer, at most 6px. Mounted only for (hover: hover) and
// (pointer: fine), and never under Calm.

const MAX = 6;
const SPRING = { type: "spring", stiffness: 320, damping: 22, mass: 0.6 } as const;

export function mount() {
  const offs: (() => void)[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("[data-magnetic]")) {
    // The resting centre, measured once on enter (minus any pull still easing
    // out): measuring the moving element on every move would damp the pull.
    let cx = 0;
    let cy = 0;
    let half = { w: 1, h: 1 };
    const enter = () => {
      const box = el.getBoundingClientRect();
      const t = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      cx = box.left + box.width / 2 - t.m41;
      cy = box.top + box.height / 2 - t.m42;
      half = { w: box.width / 2, h: box.height / 2 };
    };
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - cx) / half.w;
      const dy = (e.clientY - cy) / half.h;
      animate(el, { x: dx * MAX, y: dy * MAX }, SPRING);
    };
    const leave = () => animate(el, { x: 0, y: 0 }, SPRING);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    });
  }
  return () => offs.forEach((off) => off());
}
