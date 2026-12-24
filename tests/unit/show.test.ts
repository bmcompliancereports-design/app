import { describe, expect, it } from "vitest";
import { fit, rows } from "@/lib/fit";
import { lightCounts, PAROLS } from "@/lib/lights";
import { programme, WORLDS } from "@/lib/programme";
import { STREET_WINDOWS } from "@/lib/street-windows";
import type { Greeting } from "@/lib/types";
const g = (i: number, message: string): Greeting => ({ id: String(i), name: "N", message, featured: false, approvedAt: "" });

describe("lights", () => {
  it("lights exactly one thing per approved greeting, and never takes one away", () => {
    let last = lightCounts(0); expect(last).toEqual({ parols: 0, windows: 0, stars: 0 });
    for (let n = 1; n <= 400; n++) { const c = lightCounts(n); expect(c.parols + c.windows + c.stars).toBe(n); for (const k of ["parols", "windows", "stars"] as const) expect(c[k]).toBeGreaterThanOrEqual(last[k]); expect(c.parols).toBeLessThanOrEqual(PAROLS); expect(c.windows).toBeLessThanOrEqual(STREET_WINDOWS.length); last = c; }
  });
});
describe("programme", () => {
  const many = Array.from({ length: 41 }, (_, i) => g(i, ["Pasko na!", "Salamat sa mga kapitbahay na laging nangungumusta sa amin.", "Mahaba ".repeat(30).trim()][i % 3]!));
  it("shows every greeting exactly once per round", () => expect(programme(many, []).flatMap((s) => s.greetings.map((x) => x.id)).sort()).toEqual(many.map((x) => x.id).sort()));
  it("uses all eight worlds", () => expect(new Set(programme(many, []).map((s) => s.world))).toEqual(new Set(WORLDS)));
  it("never plays the same world twice in a row", () => { const s = programme(many, []); s.forEach((x, i) => expect(x.world).not.toBe(s[i + 1]?.world)); });
  it("still has something to show with no greetings", () => expect(programme([], []).map((s) => s.world)).toEqual(["celebration", "countdown"]));
});
describe("fit", () => {
  it("keeps every word of a poster, in order", () => { for (const m of ["Pasko na, tara na!", "Mahal ko kayo, Mama at Papa!", "Hi"]) { expect(rows(m).join(" ")).toBe(m); expect(rows(m).length).toBeLessThanOrEqual(6); } });
  it("knows the longest word", () => expect((fit("ang pinakamasarap na") as Record<string, unknown>)["--w"]).toBe(13));
});
