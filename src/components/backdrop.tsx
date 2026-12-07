/**
 * The "screen" every page sits on (DESIGN.md §9.4): a faint graticule that
 * drifts at 0.1× scroll, a soft glow at the top in the current channel color
 * (--glow) and an edge vignette. Fixed, behind everything, never interactive.
 */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="backdrop">
      <div className="backdrop-grid" />
      <div className="backdrop-glow" />
      <div className="backdrop-vignette" />
    </div>
  );
}
