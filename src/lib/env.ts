import "server-only";

// Server-side configuration for the contact form. Secrets live only in env
// vars (Vercel → Settings → Environment Variables); nothing here reaches the client.
//
// Outside production (local, CI, Vercel Preview), missing Turnstile keys fall
// back to Cloudflare's published always-pass test keys, so the form works
// without any setup. Production never falls back.

export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";
const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

export const CONTACT_FROM = "Tasnim Ahmed <tasnim@tasahmed.com>";

export function isProduction() {
  return process.env.VERCEL_ENV === "production";
}

export function turnstileSiteKey(): string | undefined {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (isProduction() ? undefined : TURNSTILE_TEST_SITE_KEY);
}

export function turnstileSecret(): string | undefined {
  return process.env.TURNSTILE_SECRET_KEY || (isProduction() ? undefined : TURNSTILE_TEST_SECRET);
}

/**
 * How messages leave the server. "resend" needs RESEND_API_KEY and
 * CONTACT_TO_EMAIL. "log" (tests only) skips sending and is refused in production.
 */
export function contactTransport():
  | { kind: "resend"; apiKey: string; to: string }
  | { kind: "log" }
  | { kind: "missing"; missing: string[] } {
  if (process.env.CONTACT_TRANSPORT === "log" && !isProduction()) return { kind: "log" };
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (apiKey && to) return { kind: "resend", apiKey, to };
  return { kind: "missing", missing: [!apiKey && "RESEND_API_KEY", !to && "CONTACT_TO_EMAIL"].filter(Boolean) as string[] };
}
