import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { type Limiter, memoryLimiter } from "@/lib/memory-limiter";

// Contact form limits: 5 messages per visitor per hour, and a hard cap of 20
// sends per day across everyone. The Resend free quota (100/day) is shared
// with Full Score's ticket emails, so a spam burst must never use it up.
//
// Counts live in Upstash Redis so every serverless instance shares them. The
// Vercel Marketplace integration sets KV_REST_API_URL / KV_REST_API_TOKEN;
// UPSTASH_REDIS_REST_URL / _TOKEN work too. Without them (local, CI) an
// in-memory limiter stands in.

export const VISITOR_LIMIT = { max: 5, windowMs: 60 * 60 * 1000 };
export const DAILY_CAP = { max: 20, windowMs: 24 * 60 * 60 * 1000 };

function redis(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

let limiters: { visitor: Limiter; daily: Limiter } | undefined;

export function contactLimiters() {
  if (limiters) return limiters;
  const client = redis();
  if (!client && process.env.VERCEL_ENV === "production") {
    console.error("Contact rate limits: no Upstash Redis env vars, falling back to per-instance memory.");
  }
  limiters = client
    ? {
        visitor: new Ratelimit({ redis: client, prefix: "contact:visitor", limiter: Ratelimit.slidingWindow(VISITOR_LIMIT.max, "1 h") }),
        daily: new Ratelimit({ redis: client, prefix: "contact:daily", limiter: Ratelimit.fixedWindow(DAILY_CAP.max, "1 d") }),
      }
    : {
        visitor: memoryLimiter(VISITOR_LIMIT.max, VISITOR_LIMIT.windowMs),
        daily: memoryLimiter(DAILY_CAP.max, DAILY_CAP.windowMs),
      };
  return limiters;
}
