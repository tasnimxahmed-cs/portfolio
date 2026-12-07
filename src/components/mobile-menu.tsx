"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { MotionToggle } from "@/components/motion-toggle";
import { isCurrent, NAV_LINKS } from "@/components/nav-links";
import { SoundToggle } from "@/components/sound-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Below 768px the nav collapses to a "Menu" button that opens a full-screen
 * sheet: a native modal <dialog>, so the page behind it is inert, with Tab
 * wrapped inside it. Esc closes it and the page can't scroll (html:has(dialog[open])).
 * A link or Close also closes it, and focus returns to the Menu button.
 */
export function MobileMenu() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // The sheet is for narrow screens only: widening the window closes it.
  useEffect(() => {
    const wide = matchMedia("(min-width: 768px)");
    const onChange = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  const close = () => dialog.current?.close();

  // A modal dialog keeps focus off the page, but Tab can still leave for the
  // browser's own toolbar: wrap it from the last control to the first and back.
  const trap = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== "Tab") return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
    const first = items[0];
    const last = items.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
        className={buttonVariants({ variant: "secondary" }, "px-4 md:hidden")}
      >
        Menu
      </button>
      <dialog
        ref={dialog}
        id="mobile-menu"
        aria-label="Menu"
        className="mobile-menu"
        onKeyDown={trap}
        onClose={() => {
          setOpen(false);
          // preventScroll: after a link to /#lab or /#about, stay at that section.
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <div className="wrap flex min-h-full flex-col gap-10 pb-10">
          <div className="flex items-center justify-between py-5">
            <p className="label text-muted">Menu</p>
            <button type="button" onClick={close} className={buttonVariants({ variant: "secondary" })}>
              Close
            </button>
          </div>
          <nav aria-label="Main">
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => {
                const current = isCurrent(pathname, "section" in link ? link.section : undefined);
                return (
                  <li key={link.href} className="border-b">
                    <Link
                      href={link.href}
                      onClick={close}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex min-h-16 items-center justify-between font-display text-[34px] leading-none font-bold tracking-[-0.03em] no-underline",
                        current ? "text-(--glow) hover:text-(--glow)" : "text-text hover:text-text",
                      )}
                    >
                      {link.label}
                      <span aria-hidden="true" className="text-[22px] text-muted">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="label mt-auto flex flex-wrap items-center gap-3">
            <SoundToggle />
            <MotionToggle />
          </div>
        </div>
      </dialog>
    </>
  );
}
