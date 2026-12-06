// Live oscilloscope canvas (DESIGN.md §9.2). Dynamically imported on the first
// pad press or Play Beat, and never under Calm or reduced motion.
//
// While audio plays (plus a 400 ms tail) each analyser's time-domain data is
// drawn every frame. Phosphor persistence: instead of clearing, each frame
// fades the previous one by 18% (destination-out, so the SVG graticule below
// stays visible) and traces leave a short afterglow. Two passes per trace: an
// 8px glow at 25% alpha, then a 2px core. `data-live` on the scope root
// cross-fades the static SVG traces out and back in over 300 ms (CSS).

type Audio = typeof import("@/lib/audio");

const TAIL_S = 0.4;
const FADE = "rgba(0,0,0,0.18)";
const MAX_DPR = 2;
// Vertical scale per channel, as a fraction of the height (matches the static traces).
const SCALE = { ch1: 0.42, ch2: 0.3 } as const;

export function mountScopeCanvas(canvas: HTMLCanvasElement, root: HTMLElement, audio: Audio): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const analysers = audio.analysers();
  const data = new Float32Array(analysers.ch1.fftSize);
  const style = getComputedStyle(root);
  const color = {
    ch1Core: style.getPropertyValue("--color-ch1-glow").trim() || "#b9fbe2",
    ch1Glow: style.getPropertyValue("--color-ch1").trim() || "#6ef5c2",
    ch2: style.getPropertyValue("--color-ch2").trim() || "#f5b94a",
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let visible = true;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    width = Math.round(canvas.clientWidth * dpr);
    height = Math.round(canvas.clientHeight * dpr);
    canvas.width = width;
    canvas.height = height;
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  function trace(analyser: AnalyserNode, scale: number, glow: string, core: string) {
    analyser.getFloatTimeDomainData(data);
    const mid = height / 2;
    const amp = height * scale;
    const step = Math.max(1, Math.floor(data.length / width) * 2);
    ctx!.beginPath();
    for (let i = 0; i < data.length; i += step) {
      const x = (i / (data.length - 1)) * width;
      const y = mid - Math.max(-1, Math.min(1, data[i])) * amp;
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.globalAlpha = 0.25;
    ctx!.lineWidth = 8 * dpr;
    ctx!.strokeStyle = glow;
    ctx!.stroke();
    ctx!.globalAlpha = 1;
    ctx!.lineWidth = 2 * dpr;
    ctx!.strokeStyle = core;
    ctx!.stroke();
  }

  function frame() {
    raf = 0;
    if (!visible || document.hidden) return;
    if (!audio.isBusy(TAIL_S)) {
      delete root.dataset.live;
      // Let the CSS fade finish, then clear for the next run.
      window.setTimeout(() => {
        if (!root.dataset.live) ctx!.clearRect(0, 0, width, height);
      }, 320);
      return;
    }
    root.dataset.live = "";
    ctx!.globalCompositeOperation = "destination-out";
    ctx!.fillStyle = FADE;
    ctx!.fillRect(0, 0, width, height);
    ctx!.globalCompositeOperation = "source-over";
    ctx!.lineJoin = "round";
    trace(analysers.ch2, SCALE.ch2, color.ch2, color.ch2);
    trace(analysers.ch1, SCALE.ch1, color.ch1Glow, color.ch1Core);
    raf = requestAnimationFrame(frame);
  }

  const wake = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  // Pause when the scope scrolls away or the tab is hidden.
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  viewObserver.observe(root);
  document.addEventListener("visibilitychange", wake);
  const offPlay = audio.onPlay(wake);
  wake();

  return () => {
    cancelAnimationFrame(raf);
    offPlay();
    resizeObserver.disconnect();
    viewObserver.disconnect();
    document.removeEventListener("visibilitychange", wake);
    delete root.dataset.live;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}
