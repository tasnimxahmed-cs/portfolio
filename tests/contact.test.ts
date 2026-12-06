import { describe, expect, it } from "vitest";

import { contactSchema, parseTopic, todayInNewYork } from "@/lib/contact";
import { memoryLimiter } from "@/lib/memory-limiter";

const base = { name: "Ada", email: "ada@example.com", message: "Hello." };

function errors(input: Record<string, unknown>) {
  const result = contactSchema.safeParse(input);
  return result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message]));
}

describe("contactSchema", () => {
  it("requires a company for job messages, but not a role", () => {
    expect(errors({ topic: "job", ...base })).toEqual({ company: "Enter your company." });
    expect(contactSchema.safeParse({ topic: "job", ...base, company: "Acme" }).success).toBe(true);
  });

  it("requires group, song, voicing and a future deadline for commissions", () => {
    expect(Object.keys(errors({ topic: "commission", ...base })).sort()).toEqual(["deadline", "group", "song", "voicing"]);
    const commission = { topic: "commission", ...base, group: "G", song: "S", voicing: "SATB" };
    expect(errors({ ...commission, deadline: "2000-01-01" })).toEqual({ deadline: "Pick a deadline that hasn't passed." });
    expect(contactSchema.safeParse({ ...commission, deadline: todayInNewYork() }).success).toBe(true);
  });

  it("trims input and rejects bad emails, blanks and overlong text", () => {
    expect(errors({ topic: "other", ...base, name: "   ", email: "nope" })).toEqual({
      name: "Enter your name.",
      email: "Enter a valid email address.",
    });
    expect(errors({ topic: "other", ...base, message: "x".repeat(5001) })).toEqual({
      message: "Keep this under 5000 characters.",
    });
    const ok = contactSchema.parse({ topic: "other", ...base, name: "  Ada  " });
    expect(ok.name).toBe("Ada");
  });

  it("rejects an unknown topic", () => {
    expect(contactSchema.safeParse({ topic: "spam", ...base }).success).toBe(false);
  });
});

describe("parseTopic", () => {
  it("accepts the three topics and falls back to job", () => {
    expect(parseTopic("commission")).toBe("commission");
    expect(parseTopic("other")).toBe("other");
    expect(parseTopic("nope")).toBe("job");
    expect(parseTopic(null)).toBe("job");
  });
});

describe("memoryLimiter", () => {
  it("allows max hits per window per key, then recovers as the window slides", async () => {
    let now = 0;
    const limiter = memoryLimiter(2, 1000, () => now);
    expect((await limiter.limit("a")).success).toBe(true);
    expect((await limiter.limit("a")).success).toBe(true);
    expect((await limiter.limit("a")).success).toBe(false);
    expect((await limiter.limit("b")).success).toBe(true);
    now = 1001;
    expect((await limiter.limit("a")).success).toBe(true);
  });
});
