import { describe, expect, it } from "vitest";

import { daysUntilFull, litPath, moonPhase, moonTooltip } from "@/lib/moon";

describe("moonPhase", () => {
  it("finds the 8 April 2024 eclipse new moon", () => {
    const m = moonPhase(new Date(Date.UTC(2024, 3, 8, 18, 21)));
    expect(m.name).toBe("New Moon");
    expect(m.percent).toBeLessThanOrEqual(1);
  });

  it("finds the 23 April 2024 full moon", () => {
    const m = moonPhase(new Date(Date.UTC(2024, 3, 23, 23, 49)));
    expect(m.name).toBe("Full Moon");
    expect(m.percent).toBeGreaterThanOrEqual(99);
  });

  it("knows waxing from waning", () => {
    expect(moonPhase(new Date(Date.UTC(2024, 3, 12))).waxing).toBe(true);
    expect(moonPhase(new Date(Date.UTC(2024, 3, 12))).name).toBe("Waxing Crescent");
    expect(moonPhase(new Date(Date.UTC(2024, 4, 4))).waxing).toBe(false);
    expect(moonPhase(new Date(Date.UTC(2024, 4, 4))).name).toBe("Waning Crescent");
  });

  it("handles dates before the reference new moon", () => {
    const m = moonPhase(new Date(Date.UTC(1999, 11, 22, 17, 31))); // full moon
    expect(m.name).toBe("Full Moon");
  });
});

describe("litPath", () => {
  it("draws a 13% waning crescent on the left, like the approved mockup", () => {
    expect(litPath({ illumination: 0.13, waxing: false })).toBe("M32 6 A26 26 0 0 0 32 58 A19.2 26 0 0 1 32 6 Z");
  });

  it("draws waxing phases on the right", () => {
    expect(litPath({ illumination: 0.25, waxing: true })).toMatch(/^M32 6 A26 26 0 0 1 32 58 A13 26 0 0 0 32 6 Z$/);
  });

  it("bulges the terminator outward for gibbous phases", () => {
    expect(litPath({ illumination: 0.75, waxing: true })).toBe("M32 6 A26 26 0 0 1 32 58 A13 26 0 0 1 32 6 Z");
  });
});

describe("daysUntilFull", () => {
  it("counts from the 8 April 2024 new moon to the 23 April full moon", () => {
    expect(daysUntilFull(moonPhase(new Date(Date.UTC(2024, 3, 8, 18, 21))))).toBe(15);
  });
  it("reads 0 on the night of a full moon", () => {
    expect(daysUntilFull(moonPhase(new Date(Date.UTC(2024, 3, 23, 23, 49))))).toBe(0);
  });
  it("wraps to the next cycle just after a full moon", () => {
    expect(daysUntilFull(moonPhase(new Date(Date.UTC(2024, 3, 25, 12))))).toBe(28);
  });
});

describe("moonTooltip", () => {
  it("formats name, percent lit and days to full", () => {
    const m = moonPhase(new Date(Date.UTC(2024, 3, 12)));
    expect(moonTooltip(m)).toMatch(/^Waxing Crescent · \d+% Lit · Full Moon in \d+ Days$/);
  });
  it("says tonight on a full moon and uses Day for one", () => {
    expect(moonTooltip(moonPhase(new Date(Date.UTC(2024, 3, 23, 23, 49))))).toMatch(/Full Moon Tonight$/);
    expect(moonTooltip(moonPhase(new Date(Date.UTC(2024, 3, 22, 23, 49))))).toMatch(/Full Moon in 1 Day$/);
  });
});
