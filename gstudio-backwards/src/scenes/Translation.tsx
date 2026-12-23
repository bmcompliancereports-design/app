import {Frame, glide, go, mix, mixR, rest} from "../components/Frame";
import type {Rect} from "../components/Frame";
import type {Shot} from "../config/revisedEDL";
import {Floor} from "./Observation";
/** Where the painted figure stands on screen when the cut comes, and therefore where the island must stand. */
export const LIGHT = {x: 853, y: 747};
const ISLAND = {x: 1185, y: 600}, K = 0.72, PULO: Rect = [0, LIGHT.y - ISLAND.y * K, 1080, 1080 * K];
export type Study = "A" | "B";
const Pulo: React.FC<{shot: Shot; f: number; study: Study}> = ({shot, f, study}) => {
  // B: the page simply stands where the painting stood. A: it starts as nothing but the island, full height, and the frame draws back to the page.
  const t = study === "A" ? go(f, shot.from, 54, rest) : 1, r = mixR([0, 0, 1080, 1920], PULO, t), k = Math.exp(mix(Math.log(2.46), Math.log(K), t));
  // The island never leaves its place on screen.
  return <Frame shot={shot} f={f} r={r} k={k} cx={ISLAND.x + (540 - LIGHT.x) / k} cy={ISLAND.y + (r[1] + r[3] / 2 - LIGHT.y) / k} />;
};
export const Translation: React.FC<{shot: Shot; f: number; study: Study}> = ({shot, f, study}) => {
  const p = (f - shot.from) / (shot.to - shot.from);
  if (shot.id === "easel") return <><Frame shot={shot} f={f} cx={405} cy={720} k={4 / 3} /><Floor o={0.62} /></>;
  if (shot.id === "pulo") return <Pulo shot={shot} f={f} study={study} />;
  if (shot.id === "figures") return <Frame shot={shot} f={f} cx={mix(560, 575, p)} cy={827} k={1.162}><Floor o={0.6} /></Frame>;
  return <Frame shot={shot} f={f} r={[140, 150, 800, 1080]} cx={432} cy={mix(560, 640, glide(p))} k={0.926} />;
};
