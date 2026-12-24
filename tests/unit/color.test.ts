import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hexToRgb, rgbToHex, wcag } from "@/lib/color";
const css = readFileSync("app/globals.css", "utf8");
const token = (n: string) => hexToRgb(css.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`))![1]!);
describe("palette", () => {
  it("is the approved one", () => { for (const [n, v] of Object.entries({ crimson: "#b51e36", green: "#124a36", gold: "#efc66d", ivory: "#fff5e4", indigo: "#101b35", amber: "#ffb84d", rose: "#d95c68" })) expect(rgbToHex(token(n))).toBe(v); });
  it("measures contrast correctly", () => expect(wcag([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5));
  it.each([["ivory", "crimson"], ["ivory", "green"], ["ivory", "indigo"], ["ink", "gold"], ["ink", "ivory"], ["ink", "paper-deep"], ["ink-muted", "ivory"], ["ink-muted", "surface-elevated"], ["crimson", "surface-elevated"], ["green", "ivory"], ["gold", "indigo"]])("%s text on %s", (a, b) => expect(wcag(token(a), token(b))).toBeGreaterThanOrEqual(4.5));
  it("gold on crimson is for large lettering only", () => expect(wcag(token("gold"), token("crimson"))).toBeGreaterThanOrEqual(3));
});
