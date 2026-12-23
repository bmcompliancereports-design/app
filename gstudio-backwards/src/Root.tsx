import {Composition} from "remotion";
import {MASTER_V11 as M} from "./config/master";
import {Master} from "./Master";
import "./styles/global.css";

export const Root: React.FC = () => (
  <Composition
    id={M.id}
    component={Master}
    width={M.width}
    height={M.height}
    fps={M.fps}
    durationInFrames={M.durationInFrames}
    defaultProps={{draft: false}}
  />
);
