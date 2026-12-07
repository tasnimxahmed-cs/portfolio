import { describe, expect, it } from "vitest";

import { signature, signatureLoop, type SignatureKind } from "@/lib/waves";

const points = (d: string) => d.slice(1).split("L").map((p) => p.split(" ").map(Number));

describe("signatureLoop", () => {
  for (const kind of ["kick", "step", "noise", "wave"] as SignatureKind[]) {
    it(`${kind}: starts as the signature and loops seamlessly at half its length`, () => {
      const base = points(signature(kind, 2));
      const loop = points(signatureLoop(kind, 2));
      expect(loop).toHaveLength(1041);
      expect(loop.slice(0, 261).map((p) => p[1])).toEqual(base.map((p) => p[1]));
      // Sliding left by half (520 points = 1040 units) lands on the same wave.
      for (let i = 0; i <= 520; i += 13) expect(loop[i + 520][1]).toBe(loop[i][1]);
      // The mirror joins without a jump.
      expect(loop[261][1]).toBe(loop[259][1]);
      expect(loop[520][1]).toBe(loop[0][1]);
    });
  }
});
