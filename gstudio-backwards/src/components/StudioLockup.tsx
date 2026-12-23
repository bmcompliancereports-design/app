import {AbsoluteFill, useCurrentFrame} from "remotion";
import {MASTER_V11 as M} from "../config/master";
import {tween} from "../config/motion";
import {WORDMARK as W} from "../config/wordmark";

export const StudioLockup: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const width = 720;
  const height = (width * W.height) / W.width;
  const {x, y, width: pw, height: ph} = W.period;
  const s = tween(f, frames, frames + 8, 0.65, 1, "snap");
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: 504 - width / 2, top: 900 - height / 2, width, height, overflow: "hidden"}}>
        <svg viewBox={`0 0 ${W.width} ${W.height}`} width={width} height={height} style={{display: "block", transform: `translateY(${tween(f, 0, frames, 110, 0, "snap")}%)`}}>
          <path d={W.letters} fill={M.colors.white} />
          {f >= frames ? (
            <rect x={x} y={y} width={pw} height={ph} fill={M.colors.accent} transform={`translate(${x + pw / 2} ${y + ph / 2}) scale(${s}) translate(${-(x + pw / 2)} ${-(y + ph / 2)})`} />
          ) : null}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
