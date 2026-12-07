import Link from "next/link";
import { arrangements, releases, site } from "#content";
import { SectionHeader } from "@/components/section-header";
import { SpotifyEmbed } from "@/components/spotify-embed";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 56 decorative bars (DESIGN.md §4 Spectrum bars), same curve as the mockup.
const BARS = Array.from({ length: 56 }, (_, i) => {
  const h = 12 + 82 * Math.abs(Math.sin(i * 0.5 + 0.4)) * Math.exp(-i / 30) + (6 * ((i * 37) % 7)) / 7;
  return { level: (Math.min(100, h) / 100).toFixed(2), lit: i < 12 };
});

const stock = [...arrangements].sort((a, b) => a.order - b.order);
const latest = [...releases].sort((a, b) => a.order - b.order)[0];

export function Music() {
  return (
    <section id="music" aria-labelledby="music-title" className="wrap section-y flex flex-col gap-8">
      <SectionHeader
        id="music-title"
        label="CH2 · A Cappella"
        labelClassName="text-ch2"
        title={site.music.title}
        action={
          <Link href={site.music.action.href} className={buttonVariants({ variant: "ch2" })}>
            {site.music.action.label}
          </Link>
        }
      />

      {/* Static bars that rise once on enter; while audio plays they follow the live frequency data (DESIGN.md §9.5, §9.7). */}
      <div aria-hidden="true" data-spectrum="" className="flex h-16 items-end gap-1">
        {BARS.map((bar, i) => (
          <div
            key={i}
            data-level={bar.level}
            className={cn("h-full flex-1 origin-bottom rounded-t-[2px]", bar.lit ? "bg-ch2" : "bg-ch2-dim")}
            style={{ "--level": bar.level, "--i": i } as React.CSSProperties}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-6">
        <div className="card flex-[1_1_420px]">
          <div className="flex flex-wrap justify-between gap-2">
            <h3 className="label font-mono text-ch2">Stock Arrangements</h3>
            <span className="label text-muted">{stock.length} Titles</span>
          </div>
          <ul>
            {stock.map((item) => (
              <li key={item.title} className="flex flex-wrap items-center justify-between gap-2 border-t py-3.5 last:border-b">
                <span className="font-display text-[20px] leading-snug font-medium">
                  {item.title} <span className="text-body text-muted">· {item.artist}</span>
                </span>
                <span className="chip">{item.status}</span>
              </li>
            ))}
          </ul>
          <p className="text-small text-muted">{site.music.stockLine}</p>
          <span className="label text-muted">{site.music.catalogLabel}</span>
        </div>

        <div className="card release-card flex-[1_1_420px]">
          <h3 className="label font-mono text-ch2">Latest Release</h3>
          <div>
            <p className="font-display text-[22px] leading-tight font-medium">{latest.title}</p>
            <p className="mt-1 text-small text-muted">{latest.subtitle}</p>
          </div>
          <SpotifyEmbed title={latest.title} embedUrl={latest.spotifyEmbed} />
          <p className="text-text-2">{latest.line}</p>
          <a href={latest.youtube} className="inline-flex min-h-11 items-center gap-1 self-start text-small text-ch2 hover:text-ch2">
            Watch on YouTube <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
