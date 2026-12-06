// In-memory stand-in for the Upstash limiters (local dev and CI). See rate-limit.ts.

export interface Limiter {
  limit(key: string): Promise<{ success: boolean }>;
}

/** Sliding-window limiter in process memory. Exported for tests. */
export function memoryLimiter(max: number, windowMs: number, now: () => number = Date.now): Limiter {
  const hits = new Map<string, number[]>();
  return {
    async limit(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return { success: false };
      }
      recent.push(t);
      hits.set(key, recent);
      return { success: true };
    },
  };
}
