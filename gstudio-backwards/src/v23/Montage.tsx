// The flat scenes: real screen recordings and artwork in sharp-edged viewports on the studio black. Everything stays above y = 1240, clear of the subtitle.
import type {CSSProperties, ReactNode} from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {Easing} from "remotion";
import {pchip} from "../v20/path";
import {T} from "./cuts";
import {file, sample, srcFrame} from "./shots";
import type {ShotId} from "./shots";

type P = {f: number};
type Rect = readonly [x: number, y: number, w: number, h: number];
export const FLOOR = 1240;
const TALL: Rect = [60, 140, 960, 1080];
const reveal = Easing.bezier(0.16, 1, 0.3, 1), settle = Easing.bezier(0.25, 0.1, 0.25, 1);
const cl = (x: number) => Math.min(1, Math.max(0, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixR = (a: Rect, b: Rect, t: number): Rect => [0, 1, 2, 3].map((i) => mix(a[i], b[i], t)) as unknown as Rect;
/** 0 to 1 over n frames from a, on one of the two house curves. */
const go = (f: number, a: number, n: number, e = reveal) => e(cl((f - a) / n));

const Pic: React.FC<{src: string; size: readonly [number, number]; r: Rect; cx: number; cy: number; k: number; o?: number}> = ({src, size: [W, H], r, cx, cy, k, o = 1}) => (
  <Img src={staticFile(src)} style={{position: "absolute", width: W * k, height: H * k, maxWidth: "none", left: r[2] / 2 - cx * k, top: r[3] / 2 - cy * k, opacity: o}} />
);
const Box: React.FC<{r: Rect; children: ReactNode; style?: CSSProperties}> = ({r, children, style}) => (
  <div style={{position: "absolute", left: r[0], top: r[1], width: r[2], height: r[3], overflow: "hidden", ...style}}>{children}</div>
);
/** A recording inside a viewport. cx, cy are the source pixel at its centre; k is screen pixels per source pixel. */
const Clip: React.FC<{id: ShotId; f: number; r: Rect; cx?: number; cy?: number; k: number; style?: CSSProperties}> = ({id, f, r, cx = 960, cy = 540, k, style}) => {
  const {a, b, t} = sample(id, f), v = {size: [1920, 1080] as const, r, cx, cy, k};
  return <Box r={r} style={style}><Pic src={file(id, a)} {...v} />{t ? <Pic src={file(id, b)} {...v} o={t} /> : null}</Box>;
};

/** Left edge of the pavilion in the Pulo Sereno recording, measured in every source frame from 445 to 465. */
const EDGE = [1206, 1111, 1022, 932, 842, 754, 673, 590, 516, 450, 383, 320, 268, 218, 179, 139, 108, 80, 58, 38, 25];
const edgeAt = pchip([...EDGE.map((_, i) => 445 + i), 466], [...EDGE, 0]);

/** The founder's own canvas, from the drawing outwards: the camera steps back as the voice says it. 24 fps footage, shown at its own rate. */
const Art: React.FC<P> = ({f}) => {
  const p = settle(cl((f - T.art) / (T.curtain + 14 - T.art))), n = Math.min(176, Math.max(1, Math.floor(((f - T.art) * 23.8) / 60) + 1)), r: Rect = [0, 0, 1080, FLOOR];
  return <Box r={r}><Pic src={`intermediates/seq/c1/${String(n).padStart(4, "0")}.jpg`} size={[720, 1280]} r={r} cx={mix(275, 360, p)} cy={560} k={mix(3.0, 1.5, p)} /></Box>;
};

const Pulo: React.FC<P> = ({f}) => {
  const r: Rect = [70, 140, 940, 1080], cx = 490, k = mix(1, 1.025, settle(cl((f - T.curtain - 22) / (T.marquee - T.curtain - 22)))), s = sample("pulo3A", f).a;
  const x = s >= 466 ? 0 : Math.max(0, r[0] + r[2] / 2 + edgeAt(s) + 5 - cx);
  return <AbsoluteFill style={{backgroundColor: "#050505", clipPath: `inset(0 0 0 ${x}px)`}}><Clip id="pulo3A" f={f} r={r} cx={cx} k={k} /></AbsoluteFill>;
};

const Marquee: React.FC<P> = ({f}) => {
  const on = go(f, T.marquee - 2, 10), off = go(f, T.iris, 14, settle);
  return <Clip id="laundry2B" f={f} r={[0, 370, 1080, 620]} cx={930} cy={500} k={0.83} style={{clipPath: `inset(0 ${off * 50}% 0 ${Math.max((1 - on) * 100, off * 50)}%)`}} />;
};

const pan = pchip([217, 236, 262, 296, 384, 428, 566], [1240, 1130, 960, 540, 540, 1100, 1100]);
const Batch: React.FC<P> = ({f}) => {
  const cx = pan(srcFrame("batch1A", f)), k = 1, full = TALL, open = go(f, T.iris, 16, settle), sq = go(f, T.iris + 24, 24), c = mix(20, 380, open);
  const hole = mixR([540 - c, 700 - c, c * 2, c * 2], full, sq), inset = `inset(${hole[1] - full[1]}px ${full[0] + full[2] - hole[0] - hole[2]}px ${full[1] + full[3] - hole[1] - hole[3]}px ${hole[0] - full[0]}px round ${(1 - sq) * c}px)`;
  const clip = <Clip id="batch1A" f={f} r={full} cx={cx} k={k} style={{clipPath: sq < 1 ? inset : undefined}} />;
  if (f < T.moves) return clip;
  // The knife's own line parts the plate; the halves leave along its normal.
  const g = go(f, T.moves, 16, Easing.bezier(0.5, 0, 0.75, 0.4)) * 1150, y = (px: number) => full[1] + full[3] / 2 + (950 - 0.4219 * (cx + (px - 540) / k) - 540) * k, nx = 0.389 * g, ny = 0.921 * g;
  return <Box r={[0, 0, 1080, FLOOR]}>
    <AbsoluteFill style={{height: 1920, clipPath: `polygon(0 0, 1080px 0, 1080px ${y(1080)}px, 0 ${y(0)}px)`, transform: `translate(${-nx}px, ${-ny}px)`}}>{clip}</AbsoluteFill>
    <AbsoluteFill style={{height: 1920, clipPath: `polygon(0 1920px, 1080px 1920px, 1080px ${y(1080)}px, 0 ${y(0)}px)`, transform: `translate(${nx}px, ${ny}px)`}}>{clip}</AbsoluteFill>
  </Box>;
};

const Pricing: React.FC<P> = ({f}) => <Clip id="laundry2Ab" f={f} r={[40, 230, 1000, 800]} cx={940} k={0.7408} style={{clipPath: `inset(0 ${(1 - go(f, T.moves + 6, 12)) * 21}px)`}} />;

/** Keeps the dialogue card one size on screen while the recording itself pushes in. */
const deskK = pchip([1081, 1092, 1112, 1133, 1156], [1, 1, 0.86, 0.62, 0.5315]);
const Quest: React.FC<P> = ({f}) => {
  if (f < T.plaza) return <Clip id="kpA" f={f} r={TALL} k={1} />;
  if (f < T.desk) return <Clip id="kpB" f={f} r={TALL} k={1} />;
  const t = go(f, T.desk, 8), k = deskK(sample("kpC1", f).a), h = Math.min(820, 1080 * k - 2);
  return <Clip id="kpC1" f={f} r={mixR(TALL, [mix(50, 30, (1 - k) / 0.4685), 670 - h / 2, mix(980, 1020, (1 - k) / 0.4685), h], t)} k={k} />;
};

const PAGES = [["saligan", 900, 1236], ["award", 1122, 1402], ["icymi", 853, 1280]] as const;
const Prints: React.FC<P> = ({f}) => {
  const h = 1100; let x = mix(-10, -640, (f - T.print) / (T.bars + 16 - T.print));
  return <Box r={[0, 140, 1080, h]}>{PAGES.map(([n, w, ph]) => { const W = (w * h) / ph, l = x; x += W; return <Img key={n} src={staticFile(`intermediates/v20b/${n}.jpg`)} style={{position: "absolute", left: l, top: 0, width: W + 0.5, height: h, maxWidth: "none"}} />; })}</Box>;
};
const Bars: React.FC<P> = ({f}) => {
  const pic = (style: CSSProperties) => <Clip id="batch1Ba" f={f} r={[0, 316, 1080, 607]} k={0.5625} style={style} />;
  if (f >= T.bars + 16) return pic({});
  return <>{[0, 1, 2, 3].map((i) => { const t = go(f, T.bars + i * 2, 10); return <AbsoluteFill key={i} style={{backgroundColor: "#050505", clipPath: `inset(0 ${(3 - i) * 270}px ${(1 - t) * 1920}px ${i * 270}px)`}}>{pic({})}</AbsoluteFill>; })}</>;
};
const List: React.FC<P> = ({f}) => <Clip id="laundry2Aa" f={f} r={TALL} cx={560} k={1} />;
const feather = "linear-gradient(to bottom, transparent, #000 12px, #000 calc(100% - 12px), transparent)";
const Corridor: React.FC<P & {id: "pulo3B1" | "pulo3B2"}> = ({f, id}) => <Clip id={id} f={f} r={[0, 280, 1080, 760]} k={0.7037} style={{maskImage: feather, WebkitMaskImage: feather}} />;

const Person: React.FC<P> = ({f}) => <Clip id="kpC2" f={f} r={[30, 330, 1020, 572]} k={mix(0.5315, 0.545, settle(cl((f - T.person) / (T.villa - T.person))))} />;
const Dial: React.FC<P & {id: "batch1Bb" | "batch1Bc" | "batchBack"}> = ({f, id}) => {
  // The last frames close to a hairline at the height where the cut line will be drawn.
  const t = id === "batchBack" ? go(f, T.dark - 34, 32, Easing.bezier(0.6, 0, 0.2, 1)) : 0;
  return <Clip id={id} f={f} r={[60, 280, 960, 680]} cx={935} k={0.63} style={t ? {clipPath: `inset(${t * 669}px 0 ${t * 9}px 0)`} : undefined} />;
};
const Portrait: React.FC<P> = ({f}) => {
  const r: Rect = [0, 0, 1080, FLOOR]; return <Box r={r}><Pic src="intermediates/v20b/bg1.jpg" size={[1080, 1920]} r={r} cx={540} cy={700} k={mix(1, 1.035, settle(cl((f - T.think) / (T.done - T.think))))} /></Box>;
};

/** True while a flat scene owns the frame and the travelling camera can rest. */
export const flat = (f: number) => (f >= T.art && f < T.world) || (f >= T.person && f < T.villa) || (f >= T.weekend && f < T.build) || (f >= T.business && f < T.answer) || (f >= T.think && f < T.dark);
export const Montage: React.FC<P> = ({f}) => {
  const on = (a: number, b: number) => f >= a && f < b, p = {f};
  return <AbsoluteFill style={{backgroundColor: "#050505"}}>
    {on(T.art, T.curtain + 22) && <Art {...p} />}{on(T.curtain, T.marquee) && <Pulo {...p} />}
    {on(T.marquee, T.iris + 14) && <Marquee {...p} />}{on(T.moves, T.door) && <Pricing {...p} />}{on(T.iris, T.moves + 16) && <Batch {...p} />}
    {on(T.door, T.print) && <Quest {...p} />}{on(T.print, T.bars + 16) && <Prints {...p} />}{on(T.bars, T.list) && <Bars {...p} />}
    {on(T.list, T.corridor) && <List {...p} />}{on(T.corridor, T.world) && <Corridor id="pulo3B1" {...p} />}
    {on(T.person, T.villa) && <Person {...p} />}{on(T.weekend, T.build) && <Corridor id="pulo3B2" {...p} />}
    {on(T.business, T.answer) && <Dial id="batch1Bb" {...p} />}{on(T.think, T.done) && <Portrait {...p} />}{on(T.done, T.back) && <Dial id="batch1Bc" {...p} />}{on(T.back, T.dark) && <Dial id="batchBack" {...p} />}
  </AbsoluteFill>;
};
