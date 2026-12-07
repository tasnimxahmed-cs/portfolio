"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useMotion } from "@/lib/motion-store";
import { useSound } from "@/lib/sound-store";

// Starts the Experience Layer (DESIGN.md §9) after first paint. Every effect is
// a dynamic import, so none of it ships in the initial bundle. Effects mount
// again on each client navigation (new page, new targets) and tear down when
// motion switches to Calm. Renders nothing.

function afterPaint(run: () => void) {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(run, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(run, 200);
  return () => clearTimeout(id);
}

export function ExperienceLoader() {
  const pathname = usePathname();
  const calm = useMotion() === "calm";
  const sound = useSound();

  useEffect(() => {
    let teardown: (() => void) | undefined;
    let cancelled = false;
    const cancelIdle = afterPaint(() => {
      void import("@/lib/experience").then(({ mountExperience }) => {
        if (cancelled) return;
        teardown = mountExperience({ calm });
        // A marker for tests: the effects for this page are mounted.
        document.documentElement.dataset.experience = "on";
      });
    });
    return () => {
      cancelled = true;
      cancelIdle();
      teardown?.();
      delete document.documentElement.dataset.experience;
    };
  }, [calm, pathname]);

  useEffect(() => {
    if (!sound) return;
    let teardown: (() => void) | undefined;
    let cancelled = false;
    void import("@/lib/experience/sound").then(({ mountSoundFx }) => {
      if (!cancelled) teardown = mountSoundFx({ pulse: !calm });
    });
    return () => {
      cancelled = true;
      teardown?.();
    };
    // Again on each navigation: the scope and spectrum it drives are per page.
  }, [sound, calm, pathname]);

  return null;
}
