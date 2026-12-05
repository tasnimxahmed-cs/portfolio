import type { MetadataRoute } from "next";

import { site } from "#content";

// Only routes that exist. /contact, /resume and case studies join as they ship.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 }];
}
