import { describe, expect, it } from "vitest";

import { dueSteps, LOOKAHEAD_S } from "@/lib/scheduler";

const STEP = 60 / 96 / 4; // sixteenths at 96 BPM

describe("dueSteps", () => {
  it("queues only the steps inside the lookahead window", () => {
    const { due, next } = dueSteps(1, 0, STEP, 1 + LOOKAHEAD_S);
    expect(due.map((d) => d.step)).toEqual([0]);
    expect(next).toBe(1);
  });

  it("continues from where the last tick stopped, without repeats or gaps", () => {
    const first = dueSteps(0, 0, STEP, 0.5);
    const second = dueSteps(0, first.next, STEP, 1);
    const steps = [...first.due, ...second.due].map((d) => d.step);
    expect(steps).toEqual(Array.from({ length: steps.length }, (_, i) => i));
    expect(second.due.every((d) => d.at >= 0.5 && d.at < 1)).toBe(true);
  });

  it("places each hit exactly on the grid", () => {
    const { due } = dueSteps(2, 0, STEP, 2 + STEP * 4);
    expect(due.map((d) => d.at)).toEqual([0, 1, 2, 3].map((i) => 2 + i * STEP));
  });
});
