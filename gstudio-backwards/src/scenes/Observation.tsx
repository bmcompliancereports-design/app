import {AbsoluteFill} from "remotion";
import {Frame, mix} from "../components/Frame";
import type {Shot} from "../config/revisedEDL";
import {pchip} from "../v20/path";
// The V22 framing: the painter's picture sat at 0.985 to 0.93 of full distance and came back again.
const front = (s: Shot) => pchip([s.from, s.to], [0.985, 0.93]), back = (s: Shot) => pchip([s.from, s.to], [0.93, 0.985]);
/** A graduated darkening in the grade, only where sunlit floor and canvas would swallow the words. */
export const Floor: React.FC<{o: number}> = ({o}) => <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(5,5,5,0) 57%, rgba(5,5,5,${o}) 70%, rgba(5,5,5,${mix(o, 1, 0.25)}) 100%)`}} />;
export const Observation: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  if (shot.id === "opening") return <Frame shot={shot} f={f} cx={540} cy={960} k={1}><Floor o={0.42} /></Frame>;
  return <><Frame shot={shot} f={f} cx={360} cy={640} k={1.5 / (shot.id === "painterFront" ? front : back)(shot)(f)} /><Floor o={0.54} /></>;
};
