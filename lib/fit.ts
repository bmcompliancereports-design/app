import type { CSSProperties } from "react";
export const css = (o: Record<string, string | number>) => o as CSSProperties;
/** What the stylesheet needs to size a greeting so that it fills its box and no word breaks. */
export function fit(message: string) {
  const n = [...message].length + message.split("\n").length * 8;
  const w = Math.max(5, ...message.split(/\s+/).map((x) => [...x].length));
  return css({ "--s": (1 / Math.sqrt(n)).toFixed(4), "--w": w });
}
/** Splits a short greeting into at most five balanced lines for poster lettering. */
export function rows(message: string): string[] {
  const words = message.split(/\s+/), total = words.join(" ").length, longest = Math.max(...words.map((w) => w.length));
  const width = Math.max(longest, Math.ceil(total / Math.min(5, Math.max(1, Math.round(Math.sqrt(total / 3.2))))));
  const out: string[] = [];
  for (const w of words) { const last = out.at(-1); if (last !== undefined && last.length + 1 + w.length <= width) out[out.length - 1] = `${last} ${w}`; else out.push(w); }
  return out;
}
