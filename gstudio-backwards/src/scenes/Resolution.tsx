import {Sequence} from "remotion";
import {cl, Frame, glide, mix} from "../components/Frame";
import {StudioLockup} from "../components/StudioLockup";
import {AT, EDL} from "../config/revisedEDL";
import type {Shot} from "../config/revisedEDL";
import {ANCHOR} from "../v20/grid";
import {World} from "../v20/World";
/** The laptop of the opening with its screen off. It comes up under the last frames of the painting. */
export const DarkScreen: React.FC<{f: number}> = ({f}) => {
  const p = glide(cl((f - AT.dark) / (AT.cake - AT.dark))), o = cl((f - AT.dark + 24) / 44); if (o <= 0) return null;
  return <Frame shot={EDL.find((s) => s.id === "dark")!} f={Math.max(f, AT.dark)} cx={540} cy={mix(1150, 1105, p)} k={mix(1, 1.1, p)} style={{opacity: o}} />;
};
/** The cake, the storefront and the closing are the approved scenes, drawn by the same code from the same originals. */
export const Resolution: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  if (shot.id === "dark") return <DarkScreen f={f} />;
  return <World offset={ANCHOR - AT.cake} />;
};
export const Closing: React.FC = () => <Sequence from={AT.lockup} durationInFrames={AT.end - AT.lockup}><StudioLockup frames={18} /></Sequence>;
