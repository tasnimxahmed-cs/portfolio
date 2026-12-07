import type { SignatureKind } from "@/lib/waves";
import { signatureLoop } from "@/lib/waves";
import { cn } from "@/lib/utils";

/**
 * A project's waveform signature (Work.dc.html). At rest it shows the 520×120
 * signature; on card hover the track drifts left in a seamless 4.8 s loop
 * (DESIGN.md §9.8). The wrapper clips, so the drift never leaves the panel.
 */
export function SignatureWave({
  kind,
  seed,
  amber,
  strokeWidth,
  className,
  pathClassName,
}: {
  kind: SignatureKind;
  seed: number;
  amber: boolean;
  strokeWidth: number;
  className?: string;
  pathClassName?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("overflow-hidden", className)}>
      <svg viewBox="0 0 2080 120" preserveAspectRatio="none" className="wave-track h-full">
        <path
          d={signatureLoop(kind, seed)}
          fill="none"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          className={cn(amber ? "stroke-ch2" : "stroke-ch1", pathClassName)}
        />
      </svg>
    </div>
  );
}
