// The only subtitle component. Georgia Regular and Georgia Italic, one line, one baseline, one size. It refuses to render with any other face.
import {useEffect, useState} from "react";
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile} from "remotion";
import {CUES} from "../config/subtitleCues";
import {COLOR, SUB} from "../designTokens";
let faces: Promise<unknown> | null = null;
const load = () => (faces ??= Promise.all([["Georgia.ttf", "normal"], ["Georgia-Italic.ttf", "italic"]].map(async ([n, style]) => {
  const face = new FontFace("GStudio Georgia", `url(${staticFile(`assets/fonts/${n}`)})`, {style, weight: "400"}); (document.fonts as unknown as {add: (f: FontFace) => void}).add(await face.load());
})));
export const QuietSubtitles: React.FC<{f: number}> = ({f}) => {
  const [h] = useState(() => delayRender("Georgia Regular and Italic")), [ok, setOk] = useState(false);
  useEffect(() => { load().then(() => { setOk(true); continueRender(h); }).catch(() => cancelRender(new Error("Missing Georgia.ttf or Georgia-Italic.ttf in public/assets/fonts/"))); }, [h]);
  const i = CUES.findIndex((c) => f >= c.from && f < c.to); if (!ok || i < 0) return null;
  const c = CUES[i], cutIn = CUES[i - 1]?.to === c.from, cutOut = CUES[i + 1]?.from === c.to;
  const o = Math.min(cutIn ? 1 : (f - c.from + 1) / SUB.fade, cutOut ? 1 : (c.to - f) / SUB.fade, 1);
  return <AbsoluteFill><svg width={1080} height={1920} style={{position: "absolute"}}>
    <text x={SUB.x} y={SUB.y} textAnchor="middle" fontFamily="GStudio Georgia" fontWeight={SUB.weight} fontSize={SUB.size} fill={COLOR.bone} opacity={o} xmlSpace="preserve">
      {c.text.split("*").map((t, k) => <tspan key={k} {...(k % 2 ? {fill: COLOR.vermilion, fontStyle: "italic"} : {})}>{t}</tspan>)}
    </text></svg></AbsoluteFill>;
};
