import Image from "next/image";

import { about, site } from "#content";
import { cn } from "@/lib/utils";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" data-thread="About" data-channel="ch1" className="wrap section-y flex flex-wrap items-center gap-12">
      <Image
        src={site.headshot.src}
        alt={site.headshot.alt}
        width={800}
        height={1000}
        sizes="(min-width: 768px) 400px, calc(100vw - 32px)"
        className="aspect-[4/5] w-full max-w-[400px] flex-[1_1_300px] rounded-photo border object-cover"
      />
      <div className="flex min-w-0 flex-[2_1_460px] flex-col gap-5">
        <h2 id="about-title" className="text-h2">
          {about.heading}
        </h2>
        <p className="text-[18px] leading-[1.65] text-text-2">{about.bio}</p>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-4">
          {about.facts.map((fact) => (
            <li key={fact.label}>
              <h3 className={cn("label font-mono", fact.channel === "ch2" ? "text-ch2" : "text-ch1")}>{fact.label}</h3>
              <p className="mt-1.5 text-small text-text-2">{fact.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
