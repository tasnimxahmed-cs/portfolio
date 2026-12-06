// Security headers for every route.
//
// CSP note: every page is pre-rendered at build time, so there is no request
// to attach a nonce to. Nonces force dynamic rendering, so inline scripts
// (React hydration data, JSON-LD) need 'unsafe-inline'. Everything else is
// locked to this origin, plus the embeds actually used: Spotify everywhere, and
// Cloudflare Turnstile (the contact form's bot check) on /contact only.

const TURNSTILE = "https://challenges.cloudflare.com";

export function contentSecurityPolicy({ dev, turnstile = false }: { dev: boolean; turnstile?: boolean }) {
  const extra = turnstile ? ` ${TURNSTILE}` : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${extra}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self'",
    `connect-src 'self'${dev ? " ws: http://localhost:*" : ""}${extra}`,
    `frame-src https://open.spotify.com${extra}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function securityHeaders({ dev }: { dev: boolean }) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy({ dev }) },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
