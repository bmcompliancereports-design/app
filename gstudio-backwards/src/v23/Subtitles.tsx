// One line, one place, one size. Screen space only: nothing in the camera or the footage can move it.
import {useState} from "react";
import {AbsoluteFill, cancelRender, continueRender, delayRender, useCurrentFrame} from "remotion";
import {useEffect} from "react";
import LINES from "./subtitles.json";
export const SUB = {x: 540, y: 1370, size: 44, max: 885, fade: 5};
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame(), [h] = useState(() => delayRender("subtitle faces"));
  useEffect(() => { Promise.all([document.fonts.load('400 44px "Archivo Narrow"', "aé’"), document.fonts.load('italic 400 44px "Archivo Narrow"', "aé’")]).then((r) => { if (r.some((x) => !x.length)) throw new Error("Archivo Narrow faces missing"); continueRender(h); }).catch(cancelRender); }, [h]);
  const i = LINES.findIndex((l) => f >= l.from && f < l.to); if (i < 0) return null;
  const l = LINES[i], joinedIn = i > 0 && LINES[i - 1].to === l.from, joinedOut = LINES[i + 1]?.from === l.to;
  // Back-to-back phrases cut cleanly; a phrase that meets silence fades for five frames.
  const o = Math.min(joinedIn ? 1 : (f - l.from + 1) / SUB.fade, joinedOut ? 1 : (l.to - f) / SUB.fade, 1);
  return <AbsoluteFill><svg width={1080} height={1920} style={{position: "absolute"}}>
    <text x={SUB.x} y={SUB.y} textAnchor="middle" fontFamily="Archivo Narrow" fontWeight={400} fontSize={SUB.size} fill="#F1EDE5" opacity={o} xmlSpace="preserve" id="sub">
      {l.text.split("*").map((t, k) => <tspan key={k} {...(k % 2 ? {fill: "#DB2E29", fontStyle: "italic"} : {})}>{t}</tspan>)}
    </text></svg></AbsoluteFill>;
};
