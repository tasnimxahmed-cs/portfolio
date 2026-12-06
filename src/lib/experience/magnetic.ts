import { animate } from "motion";

// DESIGN.md §9.5: on fine pointers, primary buttons are magnetic: a spring
// pull toward the pointer, at most 6px. Mounted only for (hover: hover) and
// (pointer: fine), and never under Calm.

const MAX = 6;
const SPRING = { type: "spring", stiffness: 320, damping: 22, mass: 0.6 } as const;

export function mount() {
  const offs: (() => void)[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("[data-magnetic]")) {
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const dx = (e.clientX - (box.left + box.width / 2)) / (box.width / 2);
      const dy = (e.clientY - (box.top + box.height / 2)) / (box.height / 2);
      animate(el, { x: dx * MAX, y: dy * MAX }, SPRING);
    };
    const leave = () => animate(el, { x: 0, y: 0 }, SPRING);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    });
  }
  return () => offs.forEach((off) => off());
}
