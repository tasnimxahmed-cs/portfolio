import { describe, expect, it } from "vitest";

import { formatTime, fractionAt, seekByKey } from "@/lib/scrub";

describe("formatTime", () => {
  it("formats minutes and zero-padded seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(7.9)).toBe("0:07");
    expect(formatTime(90)).toBe("1:30");
  });
  it("reads bad values as 0:00", () => {
    expect(formatTime(Number.NaN)).toBe("0:00");
    expect(formatTime(-3)).toBe("0:00");
    expect(formatTime(Number.POSITIVE_INFINITY)).toBe("0:00");
  });
});

describe("fractionAt", () => {
  it("maps a pointer to the track and clamps", () => {
    expect(fractionAt(150, 100, 200)).toBe(0.25);
    expect(fractionAt(50, 100, 200)).toBe(0);
    expect(fractionAt(400, 100, 200)).toBe(1);
    expect(fractionAt(10, 0, 0)).toBe(0);
  });
});

describe("seekByKey", () => {
  it("steps 5 s with arrows and clamps to the clip", () => {
    expect(seekByKey("ArrowRight", 10, 30)).toBe(15);
    expect(seekByKey("ArrowUp", 28, 30)).toBe(30);
    expect(seekByKey("ArrowLeft", 3, 30)).toBe(0);
  });
  it("jumps a tenth with Page keys and to the ends with Home and End", () => {
    expect(seekByKey("PageUp", 0, 30)).toBe(3);
    expect(seekByKey("PageDown", 10, 30)).toBe(7);
    expect(seekByKey("Home", 12, 30)).toBe(0);
    expect(seekByKey("End", 12, 30)).toBe(30);
  });
  it("ignores other keys", () => {
    expect(seekByKey(" ", 1, 30)).toBeNull();
  });
});
