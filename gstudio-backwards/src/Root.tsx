import {Composition} from "remotion";
import {MASTER_V11 as M} from "./config/master";
import {Master} from "./Master";
import {Film} from "./v20/Film";
import {FRAME} from "./designTokens";
import {QuietFilm} from "./QuietFilm";
import "./styles/global.css";

export const Root: React.FC = () => (
  <>
  <Composition
    id={M.id}
    component={Master}
    width={M.width}
    height={M.height}
    fps={M.fps}
    durationInFrames={M.durationInFrames}
    defaultProps={{draft: false}}
  />
  <Composition id="V20-WORLD" component={Film} width={1080} height={1920} fps={60} durationInFrames={4920} />
  <Composition id="V23-QUIET" component={QuietFilm} width={FRAME.width} height={FRAME.height} fps={FRAME.fps} durationInFrames={FRAME.duration} defaultProps={{study: "B" as const}} />
  <Composition id="V23-STUDY-A" component={QuietFilm} width={FRAME.width} height={FRAME.height} fps={FRAME.fps} durationInFrames={FRAME.duration} defaultProps={{study: "A" as const}} />
  </>
);
