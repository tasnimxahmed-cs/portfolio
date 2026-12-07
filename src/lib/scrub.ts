// Time and position math for the demo player's scrubber (DESIGN.md §9.8).

/** Seconds as m:ss ("0:07", "1:30"). Negative or missing values read 0:00. */
export function formatTime(seconds: number) {
  const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Where a pointer at `x` falls along a track, as a fraction from 0 to 1. */
export function fractionAt(x: number, left: number, width: number) {
  if (width <= 0) return 0;
  return Math.min(1, Math.max(0, (x - left) / width));
}

/** The time a slider key moves to, or null for keys the slider doesn't handle. */
export function seekByKey(key: string, current: number, duration: number, step = 5) {
  const clamp = (t: number) => Math.min(duration, Math.max(0, t));
  switch (key) {
    case "ArrowLeft":
    case "ArrowDown":
      return clamp(current - step);
    case "ArrowRight":
    case "ArrowUp":
      return clamp(current + step);
    case "PageDown":
      return clamp(current - duration / 10);
    case "PageUp":
      return clamp(current + duration / 10);
    case "Home":
      return 0;
    case "End":
      return duration;
    default:
      return null;
  }
}
