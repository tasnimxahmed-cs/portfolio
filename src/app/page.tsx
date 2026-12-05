import { About } from "@/components/about";
import { Lab } from "@/components/lab";
import { MissionLog } from "@/components/mission-log";
import { Music } from "@/components/music";
import { RevealObserver } from "@/components/reveal-observer";
import { ScopeHero } from "@/components/scope-hero";
import { SelectedWork } from "@/components/selected-work";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { personJsonLd, safeJson } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <ScopeHero />
        <SelectedWork />
        <MissionLog />
        <Music />
        <Lab />
        <About />
      </main>
      <SiteFooter />
      <RevealObserver />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(personJsonLd()) }} />
    </>
  );
}
