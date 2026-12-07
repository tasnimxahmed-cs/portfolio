"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef } from "react";

/**
 * next/image that fades in over 200 ms once loaded (DESIGN.md §9.9). Only an
 * image still loading at hydration is hidden first, so with slow or no JS the
 * image simply shows. The box is sized by width/height, so nothing shifts.
 */
export function FadeImage(props: ImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img && !img.complete) img.dataset.fade = "pending";
  }, []);
  return <Image ref={ref} {...props} alt={props.alt} onLoad={(e) => (e.currentTarget.dataset.fade = "in")} />;
}
