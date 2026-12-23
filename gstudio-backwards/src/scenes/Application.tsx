import {Frame, glide, go, mix, mixR, rest} from "../components/Frame";
import type {Rect} from "../components/Frame";
import type {Shot} from "../config/revisedEDL";
import {Floor} from "./Observation";
import {DarkScreen} from "./Resolution";
export const Application: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const p = (f - shot.from) / (shot.to - shot.from), since = f - shot.from;
  switch (shot.id) {
    case "laundry": return <Frame shot={shot} f={f} r={[0, 110, 1080, 1130]} cx={mix(560, 1330, go(f, shot.from + 62, 130))} cy={540} k={1.0463} />;
    case "marquee": return <Frame shot={shot} f={f} r={[0, 110, 1080, 1130]} cx={960} cy={540} k={1.0463} />;
    case "steps": return <Frame shot={shot} f={f} r={[0, 110, 1080, 1130]} cx={560} cy={540} k={1.0463} />;
    case "stillness": return <><Frame shot={shot} f={f} cx={405} cy={720} k={4 / 3} /><Floor o={0.62} /></>;
    case "villa": { const t = go(f, shot.from + 26, 120), k = Math.exp(mix(Math.log(1.2), Math.log(1080 / 1672), t)), h = 941 * k; return <Frame shot={shot} f={f} r={[0, 690 - h / 2, 1080, h]} cx={mix(1140, 836, t)} cy={470.5} k={k} />; }
    case "water": return <Frame shot={shot} f={f} r={[0, 0, 1080, 1240]} cx={540} cy={600} k={mix(1.0, 1.02, p)} />;
    // From the plate to the page it belongs to: the name on one side, half the plate on the other.
    case "batch": { const t = go(f, shot.from + 50, 72), k = mix(1.0463, 0.78, t), h = 1080 * k; return <Frame shot={shot} f={f} r={[40 * t, 675 - h / 2, 1080 - 40 * t, h]} cx={mix(1390, 667, t)} cy={540} k={k} />; }
    case "kp": { const t = go(f, shot.from + 6, 60, rest), r: Rect = mixR([330, 140, 420, 1080], [60, 140, 960, 1080], t); return <Frame shot={shot} f={f} r={r} cx={960} cy={540} k={1} />; }
    case "turtle": return <Frame shot={shot} f={f} r={[0, 140, 1080, 1080]} cx={540} cy={540} k={1} />;
    // The painting goes out while the dark screen is already there underneath; the picture is never empty.
    default: { const out = 1 - glide(Math.max(0, (since - (shot.to - shot.from) + 40) / 40)); return <><DarkScreen f={f} /><Frame shot={shot} f={f} cx={650} cy={mix(560, 552, p)} k={mix(1.86, 1.94, glide(p))} style={{opacity: out}}><Floor o={0.55} /></Frame></>; }
  }
};
