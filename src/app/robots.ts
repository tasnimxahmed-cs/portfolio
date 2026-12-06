import type { MetadataRoute } from "next";

import { site } from "#content";

export default function robots(): MetadataRoute.Robots {
  return {
    // Order pages are private links (and /orders/demo is a design preview).
    rules: { userAgent: "*", allow: "/", disallow: "/orders/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
