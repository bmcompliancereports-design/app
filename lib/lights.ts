import { STREET_WINDOWS } from "./street-windows";

export const PAROLS = 24;
/**
 * Every approved greeting lights exactly one thing, in turn: a parol, a window, a star.
 * When the parols and windows are all lit, the rest become stars, which never run out.
 */
export function lightCounts(total: number): { parols: number; windows: number; stars: number } {
  const n = Math.max(0, Math.floor(total));
  const lit = { parols: 0, windows: 0, stars: 0 };
  for (let i = 0; i < n; i++) {
    if (lit.parols === PAROLS && lit.windows === STREET_WINDOWS.length) { lit.stars += n - i; break; }
    const turn = i % 3;
    if (turn === 0 && lit.parols < PAROLS) lit.parols++;
    else if (turn === 1 && lit.windows < STREET_WINDOWS.length) lit.windows++;
    else lit.stars++;
  }
  return lit;
}
