"use client";

import { AnimatePresence, LazyMotion, m, MotionConfig } from "motion/react";

import { useMotion } from "@/lib/motion-store";

// DESIGN.md §9.8 filter chips and results. Motion's features load on demand
// (only /work and the catalog use them). Under Calm or reduced motion, Motion
// skips transform and layout animation and keeps opacity: color only.

const features = () => import("@/lib/motion-features").then((mod) => mod.default);

/** The active filter pill's slide (stiffness 500, damping 40). */
export const PILL_SPRING = { type: "spring", stiffness: 500, damping: 40 } as const;
const FADE = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const;

export function MotionScope({ children }: { children: React.ReactNode }) {
  const calm = useMotion() === "calm";
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion={calm ? "always" : "never"}>{children}</MotionConfig>
    </LazyMotion>
  );
}

/** The sliding active background inside a pressed filter button. */
export function FilterPill({ id }: { id: string }) {
  return <m.span aria-hidden="true" layoutId={id} transition={PILL_SPRING} className="absolute inset-0 -z-10 rounded-full bg-ch1" />;
}

/** A list whose items fade/scale in and out and slide into their new places. */
export function ReflowList({
  items,
  className,
  itemClassName,
}: {
  items: { id: string; node: React.ReactNode }[];
  className?: string;
  itemClassName?: string;
}) {
  return (
    <ul className={className}>
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => (
          <m.li
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ default: FADE, layout: PILL_SPRING }}
            className={itemClassName}
          >
            {item.node}
          </m.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
