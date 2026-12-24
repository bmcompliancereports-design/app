import { expect, it } from "vitest";
import { CAROLS } from "@/lib/carols";
it.each(CAROLS)("$title: melody and bass are the same length", (c) => {
  const total = c.tune.reduce((n, [, d]) => n + d, 0), bars = c.bass.length * c.bar;
  expect(total).toBeGreaterThanOrEqual(bars - c.bar / 3); expect(total).toBeLessThanOrEqual(bars + c.pickup);
  for (const [m] of c.tune) { expect(m).toBeGreaterThanOrEqual(60); expect(m).toBeLessThanOrEqual(77); }
});
