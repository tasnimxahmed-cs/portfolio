"use client";

import Image from "next/image";
import { useRef } from "react";

import { CASE_SHOTS, type ShotName } from "@/lib/case-shots";
import { cn } from "@/lib/utils";

/**
 * A case study screenshot in a figure with its caption. The image is a button
 * that opens the full-size file in a native modal <dialog> (a simple
 * lightbox): Esc, the Close button or a click outside the image closes it, and
 * focus goes back to the button. width/height reserve the box, so nothing shifts.
 */
export function CaseFigure({
  name,
  sizes,
  eager = false,
  className,
}: {
  name: ShotName;
  /** The `sizes` hint for the laid-out width. */
  sizes: string;
  /** Above the fold: load at once instead of lazily. */
  eager?: boolean;
  className?: string;
}) {
  const shot = CASE_SHOTS[name];
  const src = `/images/work/full-score/${name}.webp`;
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const width = Math.round(shot.width / 2);
  const height = Math.round(shot.height / 2);

  return (
    <figure className={cn("flex min-w-0 flex-col gap-2.5", className)}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-label={`Enlarge: ${shot.alt}`}
        onClick={() => dialog.current?.showModal()}
        className="case-shot block cursor-zoom-in overflow-hidden rounded-readout border bg-scope"
      >
        <Image
          src={src}
          alt=""
          width={width}
          height={height}
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className="block h-auto w-full"
        />
      </button>
      <figcaption className="text-small text-muted">{shot.caption}</figcaption>
      <dialog
        ref={dialog}
        aria-label={shot.caption}
        className="lightbox"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onClose={() => trigger.current?.focus()}
      >
        <div className="flex max-h-full flex-col items-end gap-3">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="label inline-flex min-h-11 items-center rounded-full border border-border-strong bg-surface px-4 text-text"
          >
            Close
          </button>
          <Image
            src={src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            sizes="(min-width: 1440px) 1360px, 94vw"
            loading="lazy"
            className="lightbox-image rounded-readout border"
          />
        </div>
      </dialog>
    </figure>
  );
}
