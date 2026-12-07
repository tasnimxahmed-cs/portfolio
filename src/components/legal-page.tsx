import type { Metadata } from "next";

import { PageTransition } from "@/components/page-transition";
import { ComingSoon, SHOW_TODOS, Todo } from "@/components/todo";

// Legal pages are stubs until Tas writes the terms (docs/content.md "Legal
// pages"). They stay noindex and out of the sitemap until then.

export function legalMetadata(title: string, description: string): Metadata {
  return { title, description, robots: { index: false, follow: true } };
}

export function LegalPage({ title, todo }: { title: string; todo: string[] }) {
  return (
    <PageTransition>
      <main id="main" className="wrap flex flex-col gap-5 pt-14 pb-[72px] md:pt-20 md:pb-[104px]">
        <p className="label text-muted">Legal</p>
        <h1 className="font-display text-[clamp(44px,6vw,76px)] leading-[0.95] font-bold tracking-[-0.04em]">{title}</h1>
        {SHOW_TODOS ? (
          <ul className="flex max-w-[680px] flex-col gap-3 text-text-2">
            {todo.map((item) => (
              <li key={item}>
                <Todo>{item}</Todo>
              </li>
            ))}
          </ul>
        ) : (
          <ComingSoon />
        )}
      </main>
    </PageTransition>
  );
}
