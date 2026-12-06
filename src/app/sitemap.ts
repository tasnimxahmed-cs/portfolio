import type { MetadataRoute } from "next";

import { caseStudies, site } from "#content";
import { sortedArrangements } from "@/lib/arrangements";

// Public, indexable routes only. Left out on purpose: /orders/* (private
// links) and /licenses, /privacy, /terms (noindex until Tas writes them).
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, site.url).toString();
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: url("/work"), changeFrequency: "monthly", priority: 0.8 },
    ...caseStudies.map((c) => ({ url: url(`/work/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: url("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: url("/music/arrangements"), changeFrequency: "monthly", priority: 0.6 },
    ...sortedArrangements.map((a) => ({
      url: url(`/music/arrangements/${a.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
