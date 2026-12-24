/** Public-domain carols as [note, length in eighths]. bass: one root per bar. */
export type Carol = { title: string; eighth: number; bar: number; pickup: number; tune: [number, number][]; bass: number[] };
const N = (s: string): [number, number][] => s.trim().split(/\s+/).map((x) => x.split(":").map(Number) as [number, number]);
const WISH = "62:2 67:2 67:1 69:1 67:1 66:1 64:2 64:2 64:2 69:2 69:1 71:1 69:1 67:1 66:2 62:2 62:2 71:2 71:1 72:1 71:1 69:1 67:2 64:2 62:1 62:1 64:2 69:2 66:2 67:4";
const TIDINGS = "62:2 67:2 67:2 67:2 66:4 66:2 67:2 66:2 64:2 62:4 69:2 71:2 69:2 67:2 74:2 62:2 62:1 62:1 64:2 69:2 66:2 67:4";
const WISH_BASS = [55, 48, 57, 50, 59, 52, 50, 55], TIDINGS_BASS = [55, 50, 57, 50, 55, 50, 50, 55];
const JINGLE = "71:2 71:2 71:4 71:2 71:2 71:4 71:2 74:2 67:3 69:1 71:8";
export const CAROLS: Carol[] = [
  { title: "We Wish You a Merry Christmas", eighth: 0.205, bar: 6, pickup: 2, tune: N(`${WISH} ${TIDINGS} ${WISH}`), bass: [...WISH_BASS, ...TIDINGS_BASS, ...WISH_BASS] },
  { title: "Jingle Bells", eighth: 0.16, bar: 8, pickup: 0, tune: N(`${JINGLE} 72:2 72:2 72:3 72:1 72:2 71:2 71:2 71:1 71:1 71:2 69:2 69:2 71:2 69:4 74:4 ${JINGLE} 72:2 72:2 72:3 72:1 72:2 71:2 71:2 71:1 71:1 74:2 74:2 72:2 69:2 67:8`), bass: [55, 55, 55, 55, 48, 55, 57, 50, 55, 55, 55, 55, 48, 55, 50, 55] },
  { title: "Silent Night", eighth: 0.31, bar: 6, pickup: 0, tune: N("67:3 69:1 67:2 64:6 67:3 69:1 67:2 64:6 74:4 74:2 71:6 72:4 72:2 67:6 69:4 69:2 72:3 71:1 69:2 67:3 69:1 67:2 64:6 69:4 69:2 72:3 71:1 69:2 67:3 69:1 67:2 64:6 74:4 74:2 77:3 74:1 71:2 72:6 76:6 72:2 67:2 64:2 67:3 65:1 62:2 60:12"), bass: [48, 48, 48, 48, 55, 55, 48, 48, 53, 53, 48, 48, 53, 53, 48, 48, 55, 55, 48, 48, 48, 55, 48, 48] },
];
