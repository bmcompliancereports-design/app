import {Composition} from "remotion";
import {MASTER_V11 as M} from "./config/master";
import {Master} from "./Master";
import {END} from "./v20/grid";
import {Film} from "./v20/Film";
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
  <Composition id="V20-WORLD" component={Film} width={1080} height={1920} fps={60} durationInFrames={END} />
  </>
);
