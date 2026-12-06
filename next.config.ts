import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";

import { contentSecurityPolicy, securityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  devIndicators: false,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Build the Velite content (content/*.yml -> .velite) before Next compiles,
// and keep it watching in dev. The env flag stops worker processes repeating it.
export default async function config(phase: string): Promise<NextConfig> {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const isBuild = phase === PHASE_PRODUCTION_BUILD;
  if ((isDev || isBuild) && !process.env.VELITE_STARTED) {
    process.env.VELITE_STARTED = "1";
    const { build } = await import("velite");
    await build({ watch: isDev, clean: !isDev });
  }
  return {
    ...nextConfig,
    async headers() {
      return [
        { source: "/:path*", headers: securityHeaders({ dev: isDev }) },
        // Later rules win for the same key: only /contact may load Turnstile.
        {
          source: "/contact",
          headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy({ dev: isDev, turnstile: true }) }],
        },
      ];
    },
  };
}
