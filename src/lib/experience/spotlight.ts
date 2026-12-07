// DESIGN.md §9.8: a soft spotlight follows the pointer across a hovered card.
// One delegated pointermove listener, throttled to one write per frame; it
// writes --mx/--my on the hovered card's .card-spot only (no inherited vars).

export function mount() {
  let frame = 0;
  let last: PointerEvent | undefined;

  const write = () => {
    frame = 0;
    const e = last;
    if (!e || !(e.target instanceof Element)) return;
    const card = e.target.closest<HTMLElement>(".hover-card");
    const spot = card?.querySelector<HTMLElement>(":scope > .card-spot");
    if (!card || !spot) return;
    const box = card.getBoundingClientRect();
    spot.style.setProperty("--mx", `${Math.round(e.clientX - box.left)}px`);
    spot.style.setProperty("--my", `${Math.round(e.clientY - box.top)}px`);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    last = e;
    if (!frame) frame = requestAnimationFrame(write);
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("pointermove", onMove);
  };
}
