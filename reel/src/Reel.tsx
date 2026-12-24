import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ALABASTER, OBSIDIAN, SANS, SERIF, VERMILION, editorial, overshoot, primary, tw} from './theme';
import {Box, CounterPlate, GRADE, Grain, Grid, Mask, PLATE, Scrim, Shear, Sub, boxStyle} from './primitives';
import {SFX} from './sfx';

const linear = (t: number) => t;
const fill: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
const Cut: React.FC<{from: number; to: number; name: string; children: React.ReactNode}> = ({from, to, name, children}) => (
  <Sequence from={from} durationInFrames={to - from} name={name}>{children}</Sequence>
);
/** A shot inside a scene, on scene-local frames. */
const Shot: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={from} durationInFrames={to - from} layout="none">{children}</Sequence>
);
const Ground: React.FC<{c: string; children?: React.ReactNode}> = ({c, children}) => <AbsoluteFill style={{background: c}}>{children}</AbsoluteFill>;
const Clip: React.FC<{src: string; from?: number; rate?: number; style?: React.CSSProperties}> = ({src, from = 0, rate = 1, style}) => (
  <OffthreadVideo muted src={staticFile(src)} startFrom={from} playbackRate={rate} style={{...fill, ...style}} />
);
const Cover: React.FC<{src: string; x: number}> = ({src, x}) => <Img src={staticFile(src)} style={{...fill, objectPosition: `${x}% 50%`}} />;

/* 0-128: the same word three times, on the sketch. It stays under the tear until it is gone. */
const Graphite: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Clip src="assets/graphite_15fps.mp4" style={{filter: GRADE}} />
    <Scrim />
    <div style={{position: 'absolute', left: 60, top: 806, fontFamily: SERIF, fontSize: 158, lineHeight: 0.9, letterSpacing: '-0.045em', color: OBSIDIAN}}>
      {[18, 28, 38].map((at) => <Mask key={at} at={at}>Template</Mask>)}
    </div>
    <Sub text="Most websites start with a template." at={0} until={140} />
  </Ground>
);

/* 105-210. Both clips share one camera, so a single transform keeps the bezel locked across the cut.
   The lift puts the laptop inside the safe zone and the subtitle on dark table. */
const LIFT = -150;
const Laptop: React.FC = () => (
  <>
    <AbsoluteFill style={{transform: `translateY(${LIFT}px)`}}>
      <Shot from={0} to={53}><Clip src="assets/laptop_red.cfr.mp4" from={97} /></Shot>
      <Shot from={53} to={105}><Clip src="assets/laptop_vision.cfr.mp4" from={43} /></Shot>
    </AbsoluteFill>
    <div style={{position: 'absolute', top: 1560, width: 1080, height: 360, background: 'linear-gradient(rgba(5,5,5,0), #050505 190px)'}} />
    <Sub text="I build *backwards.*" at={16} until={105} />
  </>
);

/* 210-315: Primitive E. Headlines strike as type, then lock into the archive column. */
const ESSAYS = [
  {lines: ['Mga Bagay na', 'Naiiwan Kapag Hindi', 'Tayo Nakatingin'], img: 'assets/essay_01.jpg', src: {x: 64, y: 79, w: 401, h: 445}, iw: 1179, ih: 706},
  {lines: ['Ang Mahal ng', 'Libre sa Gobyerno'], img: 'assets/essay_02.jpg', src: {x: 64, y: 83, w: 401, h: 401}, iw: 1179, ih: 752},
  {lines: ['The Myth of', 'Taking the', 'High Road'], img: 'assets/essay_03.jpg', src: {x: 710, y: 96, w: 401, h: 400}, iw: 1172, ih: 741},
];
const ROW = 350;
const Essays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground c={OBSIDIAN}>
      <Shot from={0} to={80}>
        <Grid cols={[60, 390, 1019]} rows={[240, 590, 940, 1289]} color={ALABASTER} opacity={0.28} />
        {ESSAYS.map((e, i) => {
          const start = i * 11;
          const snap = 34 + i * 5;
          const t = tw(f, snap, 12, 0, 1);
          const top = 240 + i * ROW;
          const k = 330 / e.src.w;
          return (
            <React.Fragment key={e.img}>
              <div style={{...boxStyle({x: 60, y: top, w: 330, h: ROW}), clipPath: `inset(0 ${100 - t * 100}% 0 0)`}}>
                <Img src={staticFile(e.img)} style={{position: 'absolute', maxWidth: 'none', width: e.iw * k, height: e.ih * k, left: -e.src.x * k, top: -e.src.y * k + (ROW - e.src.h * k) / 2}} />
              </div>
              <div
                style={{
                  position: 'absolute', left: 60, top: top + 22, fontFamily: SANS, color: ALABASTER, fontSize: 100, lineHeight: 1.0, letterSpacing: '-0.055em',
                  transformOrigin: '0 0', transform: `translate(${t * 360}px, ${t * 12}px) scale(${1 - t * 0.33})`,
                }}
              >
                {e.lines.map((l, j) => <Mask key={l} at={start + j * 5}>{l}</Mask>)}
              </div>
            </React.Fragment>
          );
        })}
      </Shot>
      <Shot from={80} to={105}>
        <AbsoluteFill style={{transform: 'translateY(-210px)'}}><Clip src="assets/written_word_laptop.mp4" from={620} rate={1.6} /></AbsoluteFill>
        <Scrim />
      </Shot>
    </Ground>
  );
};

/* 315-480: Primitive B. */
const Painter: React.FC = () => {
  const f = useCurrentFrame();
  const hero: Box = {x: 165, y: 260, w: 750, h: 1000};
  const settle = overshoot(f);
  return (
    <Ground c={OBSIDIAN}>
      <AbsoluteFill style={{perspective: 1200, transformStyle: 'preserve-3d', transform: `translateY(${tw(f, 105, 60, 28, 0, editorial)}px) scale(${tw(f, 105, 60, 1.06, 1, editorial)})`, transformOrigin: '540px 760px'}}>
        <AbsoluteFill style={{transform: `translateZ(-180px) translateX(${tw(f, 0, 165, 22, -22, linear)}px) scale(1.24)`, opacity: 0.42}}>
          <Clip src="assets/bons_artworks_bg.mp4" from={20} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 40%, rgba(5,5,5,0) 55%, rgba(5,5,5,0.6) 100%), linear-gradient(rgba(5,5,5,0) 1150px, rgba(5,5,5,0.94) 1350px)'}} />
        <Grid cols={[60, 164, 915, 1019]} rows={[259, 1260]} color={ALABASTER} opacity={0.28} />
        <div style={{...boxStyle(hero), transform: `rotateY(${interpolate(settle, [0, 1], [-1.8, 0.8]) * (1 - tw(f, 105, 60, 0, 1, editorial))}deg)`}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${tw(f, 105, 60, 1.04, 1, editorial)})`}}>
            <Clip src="assets/bons_painting.cfr.mp4" from={66} style={{height: 'auto', aspectRatio: '720 / 1280', top: -170, filter: 'contrast(1.06) saturate(0.90)'}} />
          </div>
        </div>
      </AbsoluteFill>
    </Ground>
  );
};

/* 480-660 */
const Hospitality: React.FC = () => (
  <Ground c={ALABASTER}>
    <Shot from={0} to={30}><CounterPlate scrim><Cover src="assets/Cover-Pulo-Sereno.png" x={3} /></CounterPlate></Shot>
    <Shot from={30} to={180}><div style={boxStyle(PLATE)}><Clip src="ui/rates.v23.mp4" /></div><Scrim box={PLATE} /></Shot>
    <Sub text="So resorts get direct bookings" at={2} until={95} />
    <Sub text="before the first *DM.*" at={95} until={180} />
  </Ground>
);

/* 660-852: press +20 g on the live build, then follow the price to the plate. */
const Kitchen: React.FC = () => {
  const f = useCurrentFrame();
  const K = 1.44; // canvas px per page px
  const x = tw(f - 30, 26, 38, 0, 557, (t) => t * t * (3 - 2 * t));
  return (
    <Ground c={OBSIDIAN}>
      <Shot from={0} to={30}><CounterPlate scrim><Cover src="assets/Cover-BatchCraft.jpg" x={6.3} /></CounterPlate></Shot>
      <Shot from={30} to={192}>
        <div style={boxStyle(PLATE)}>
          <Clip src="ui/costing.v23.mp4" style={{width: 1280 * K, height: 800 * K, maxWidth: 'none', left: -x * K, top: -76}} />
        </div>
        <Scrim box={PLATE} />
      </Shot>
      <Sub text="Kitchens know their prep and costs" at={2} until={100} />
      <Sub text="before the doors open." at={100} until={192} />
    </Ground>
  );
};

/* 852-1080 */
const KP: Box = {x: 45, y: 482, w: 990, h: 557};
const Civic: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Shot from={0} to={64}><CounterPlate scrim><Cover src="assets/Cover-Ang-Saligan.jpg" x={99} /></CounterPlate></Shot>
    <Shot from={42} to={72}><Shear><div style={boxStyle(PLATE)}><Cover src="assets/Cover-Project-GABAY.jpg" x={95} /></div></Shear></Shot>
    <Shot from={42} to={72}><Scrim box={PLATE} /></Shot>
    <Shot from={72} to={228}>
      <Grid cols={[45, 1035]} rows={[240, 481, 1039, 1280]} color={ALABASTER} opacity={0.28} />
      <Shot from={0} to={72}><div style={boxStyle(KP)}><Clip src="assets/kp_quest_new.mp4" from={72} /></div></Shot>
      <Shot from={72} to={156}><div style={boxStyle(KP)}><Clip src="assets/kp_quest_new.mp4" from={513} /></div></Shot>
    </Shot>
    <Sub text="At minsan, alam mo na ang *kailangan*" at={2} until={113} />
    <Sub text="bago ka pa *pumila.*" at={113} until={228} />
  </Ground>
);

/* 1080-1230: Primitive D. Five apps on 25-frame snaps; the sixth snap is the whole grid. */
const APPS = [
  {src: 'laundry', x: 45, y: 330},
  {src: 'assets/Cover-AtelierBook.jpg', x: 210, y: 795},
  {src: 'assets/Cover-BuildQuote.png', x: 210, y: 330},
  {src: 'assets/Cover-Jukebox.jpg', x: 45, y: 795},
  {src: 'assets/Cover-Project-BANTAY.jpg', x: 45, y: 330},
];
const App: React.FC<{src: string; from?: number}> = ({src, from = 0}) =>
  src === 'laundry' ? <Clip src="assets/showcases_joined.mp4" from={2934 + from} rate={0.6} /> : <Cover src={src} x={50} />;
const Strobe: React.FC = () => {
  const f = useCurrentFrame();
  const W = 825;
  const H = 465;
  return (
    <Ground c={OBSIDIAN}>
      <Shot from={0} to={125}>
        <Grid cols={[45, 210, 870, 1035]} rows={[330, 795, 1260]} color={ALABASTER} opacity={0.28} />
        {APPS.map((a, i) => (
          <Shot key={a.src} from={i * 25} to={Math.min(i + 2, 5) * 25}>
            <div style={boxStyle({x: a.x, y: a.y, w: W, h: H})}>
              <div style={{position: 'absolute', left: -24, top: 0, width: W + 48, height: H, transform: `translateX(${tw(f, i * 25, 50, i % 2 ? 20 : -20, i % 2 ? -20 : 20, linear)}px)`}}><App src={a.src} /></div>
            </div>
          </Shot>
        ))}
      </Shot>
      <Shot from={125} to={150}>
        <Grid cols={[45, 540, 1035]} rows={[330, 608, 886, 1164]} color={ALABASTER} opacity={0.28} />
        {APPS.map((a, i) => (
          <div key={a.src} style={boxStyle({x: i % 2 ? 540 : 45, y: 330 + Math.floor(i / 2) * 278, w: 495, h: 278})}><App src={a.src} from={40} /></div>
        ))}
      </Shot>
      <Sub text="Different problems, different experiences." at={2} until={150} />
    </Ground>
  );
};

const display: React.CSSProperties = {position: 'absolute', left: 0, width: 1080, textAlign: 'center', fontFamily: SERIF, color: ALABASTER, letterSpacing: '-0.025em'};
/* 1230-1512 */
const Type: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Shot from={0} to={120}>
      <div style={{...display, top: 730, fontSize: 150, lineHeight: 1.06}}><Mask at={22}>One creative</Mask><Mask at={34}>perspective.</Mask></div>
    </Shot>
    <Shot from={120} to={282}>
      <div style={{...display, top: 700, fontSize: 122, lineHeight: 1.1}}><Mask at={24}>What should</Mask><Mask at={36}>your next project</Mask><Mask at={68}>make possible?</Mask></div>
    </Shot>
  </Ground>
);

/* 1512-1770 */
const STORE: Box = {x: 45, y: 240, w: 990, h: 1060};
const Stinger: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground c={OBSIDIAN}>
      <Shot from={0} to={78}>
        <Clip src="assets/Ganache-Macro.fit.mp4" rate={0.95} style={{filter: 'contrast(1.08) saturate(0.92) sepia(0.06)', transform: `scale(${tw(f, 0, 78, 1, 1.06, linear)})`}} />
        <Scrim />
      </Shot>
      <Shot from={78} to={258}>
        <CounterPlate box={STORE} rise={36} from={1.08} to={1.01}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${tw(f, 99, 159, 1, 1.03, primary)})`}}>
            <Clip src="assets/mernels_store.mp4" from={6} style={{objectPosition: '51% 50%', filter: 'contrast(1.06) saturate(0.92)'}} />
          </div>
        </CounterPlate>
      </Shot>
      <Sub text="And this next one—" at={2} until={98} />
      <Sub text="chances are, you’ve had a *slice* of it." at={98} until={258} />
    </Ground>
  );
};

/* 1770-1920 */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const line: React.CSSProperties = {position: 'absolute', left: 60, width: 960, fontFamily: SERIF, color: OBSIDIAN};
  return (
    <Ground c={ALABASTER}>
      <div style={{...line, top: 580, fontSize: 168, letterSpacing: '-0.035em', lineHeight: 1.05}}>
        <Mask at={2}>G. STUDIO<span style={{color: VERMILION}}>.</span></Mask>
      </div>
      <div style={{position: 'absolute', left: 60, top: 820, height: 1, width: tw(f, 10, 30, 0, 960), background: OBSIDIAN}} />
      <div style={{...line, top: 880}}>
        <Mask at={22} style={{fontSize: 80, lineHeight: 1.2, letterSpacing: '-0.015em'}}>COMMENT “PREVIEW”</Mask>
        <Mask at={30} style={{fontSize: 49, lineHeight: 1.45}}><em>for a free backwards concept of your site</em></Mask>
      </div>
      <div style={{...line, top: 1120, fontSize: 38, letterSpacing: '0.04em', lineHeight: 1.4}}><Mask at={42}>OR TAP THE LINK IN BIO</Mask></div>
    </Ground>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: OBSIDIAN}}>
    <Cut from={0} to={128} name="Graphite"><Graphite /></Cut>
    <Cut from={105} to={210} name="A · Red / Vision"><Shear><Laptop /></Shear></Cut>
    <Cut from={210} to={315} name="E · Essays"><Essays /></Cut>
    <Cut from={315} to={480} name="B · Painter"><Painter /></Cut>
    <Cut from={210} to={480} name="Subs · writer, painter">
      <Sub text="I’m Bons, a *writer* and *painter*" at={2} until={135} />
      <Sub text="who builds custom sites and tools." at={135} until={270} />
    </Cut>
    <Cut from={480} to={660} name="C · Hospitality"><Hospitality /></Cut>
    <Cut from={660} to={852} name="C · Kitchen"><Kitchen /></Cut>
    <Cut from={852} to={1080} name="Civic"><Civic /></Cut>
    <Cut from={1080} to={1230} name="D · Strobe"><Strobe /></Cut>
    <Cut from={1230} to={1512} name="Perspective + question"><Type /></Cut>
    <Cut from={1512} to={1770} name="Mer-Nel's"><Stinger /></Cut>
    <Cut from={1770} to={1920} name="End card"><EndCard /></Cut>
    <Grain />
    <Audio src={staticFile('assets/vo_backwards_30s.mp3')} />
    <Audio src={staticFile('sfx/bed.wav')} />
    {SFX.map((s, i) => (
      <Sequence key={i} from={s.at} name={`sfx ${s.file}`}><Audio src={staticFile(`sfx/${s.file}.wav`)} /></Sequence>
    ))}
  </AbsoluteFill>
);
