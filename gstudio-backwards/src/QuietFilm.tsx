import {AbsoluteFill, useCurrentFrame} from "remotion";
import {QuietSubtitles} from "./components/QuietSubtitles";
import {shotAt} from "./config/revisedEDL";
import {COLOR} from "./designTokens";
import {Application} from "./scenes/Application";
import {Observation} from "./scenes/Observation";
import {Closing, Resolution} from "./scenes/Resolution";
import {Translation} from "./scenes/Translation";
import type {Study} from "./scenes/Translation";
const ACTS = {Observation, Application, Resolution} as const;
export const QuietFilm: React.FC<{study: Study}> = ({study}) => {
  const f = useCurrentFrame(), shot = shotAt(f);
  const Scene = shot.act === "Translation" ? null : ACTS[shot.act];
  return <AbsoluteFill style={{backgroundColor: COLOR.night}}>{Scene ? <Scene shot={shot} f={f} /> : <Translation shot={shot} f={f} study={study} />}<Closing /><QuietSubtitles f={f} /></AbsoluteFill>;
};
