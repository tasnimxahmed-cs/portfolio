import { About } from "@/components/about";
import { Lab } from "@/components/lab";
import { MissionLog } from "@/components/mission-log";
import { Music } from "@/components/music";
import { PageTransition } from "@/components/page-transition";
import { ScopeHero } from "@/components/scope-hero";
import { SelectedWork } from "@/components/selected-work";
import { personJsonLd, safeJson } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <PageTransition>
        <main id="main">
          <ScopeHero />
          <SelectedWork />
          <MissionLog />
          <Music />
          <Lab />
          <About />
        </main>
      </PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(personJsonLd()) }} />
    </>
  );
}
