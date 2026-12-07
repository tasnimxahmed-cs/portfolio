// DESIGN.md §9.4: the backdrop grid drifts at 0.1× scroll on a CSS scroll
// timeline. CSS can't read the page's scroll range, so this writes it to
// --scroll-max whenever the page or the window changes size (a size observer,
// not a scroll listener). The grid layer grows by the same 0.1× so it never
// runs out.

export function mount() {
  const root = document.documentElement;
  const update = () => root.style.setProperty("--scroll-max", `${Math.max(0, root.scrollHeight - window.innerHeight)}px`);
  const resize = new ResizeObserver(update);
  resize.observe(document.body);
  window.addEventListener("resize", update);
  update();
  return () => {
    resize.disconnect();
    window.removeEventListener("resize", update);
    root.style.removeProperty("--scroll-max");
  };
}
