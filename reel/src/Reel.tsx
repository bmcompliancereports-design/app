import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from 'remotion';
import {ALABASTER, OBSIDIAN, SERIF, VERMILION, editorial, overshoot, primary, tw} from './theme';
import {CounterPlate, Crop, GRADE, Grain, Grid, Mask, PLATE, Shear, Sub, boxStyle} from './primitives';
import {SFX} from './sfx';

const linear = (t: number) => t;
const Cut: React.FC<{from: number; to: number; name: string; children: React.ReactNode}> = ({from, to, name, children}) => (
  <Sequence from={from} durationInFrames={to - from} name={name}>{children}</Sequence>
);
const Ground: React.FC<{c: string; children?: React.ReactNode}> = ({c, children}) => <AbsoluteFill style={{background: c}}>{children}</AbsoluteFill>;

/* 0-142: the template world. Stays underneath the tear until it is gone. */
const Graphite: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground c={ALABASTER}>
      <OffthreadVideo muted src={staticFile('assets/Graphite-Study.post.mp4')} style={{width: 1080, height: 1920, filter: GRADE, transform: `scale(${tw(f, 0, 142, 1.12, 1.03, linear)})`, transformOrigin: '60% 34%'}} />
      <Sub text="Most websites start with a template." at={2} until={200} color={OBSIDIAN} />
    </Ground>
  );
};

/* 120-210: the finished site, torn in. */
const PuloHero: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 1290, overflow: 'hidden'}}>
        {f < 50 ? (
          <OffthreadVideo muted src={staticFile('ui/hero.mp4')} style={{width: 1080, height: 1290, transform: `scale(${tw(f, 0, 50, 1, 1.035, linear)})`}} />
        ) : (
          <Sequence from={50} layout="none">
            <OffthreadVideo muted src={staticFile('ui/arrival.mp4')} style={{width: 1080, height: 1290, transform: `scale(${tw(f, 50, 40, 1.03, 1, primary)})`}} />
          </Sequence>
        )}
      </div>
      <Sub text="I build *backwards.*" at={34} until={90} />
    </>
  );
};

/* 210-360: Primitive B. Crops exclude every face: hand, knife and canvas only. */
const Hands: React.FC = () => {
  const f = useCurrentFrame();
  const settle = overshoot(f);
  const tight = f >= 75;
  return (
    <Ground c={OBSIDIAN}>
      <AbsoluteFill style={{perspective: 1200}}>
        <Grid cols={[-120, 60, 240, 420, 600, 780, 960, 1140]} rows={[240, 450, 660, 870, 1080, 1290]} color={ALABASTER} opacity={0.35} dx={tw(f, 0, 150, 0, -200 * 0.2, linear)} bleed={80} />
        <div style={{...boxStyle({x: 130, y: 240, w: 560, h: 800}), transform: `translateX(${tw(f, 0, 150, 40, 40 - 200 * 0.55)}px) rotateY(${tw(f, 0, 150, -1.5, 0.5)}deg)`}}>
          <Img src={staticFile('assets/Graphite-Still.jpg')} style={{position: 'absolute', width: 980, left: -400, top: -120, filter: GRADE}} />
        </div>
        <div style={{...boxStyle({x: 270, y: 400, w: 750, h: 890}), transform: `scale(1) rotateY(${interpolate(settle, [0, 1], [-2, 1])}deg)`}}>
          <div style={{transform: `scale(${tight ? tw(f, 75, 75, 1, 1.05, linear) : tw(f, 0, 75, 1.05, 1, linear)})`, width: 750, height: 890}}>
            {tight ? (
              <Sequence from={75} layout="none">
                <Crop src="assets/Studio-Painters-3x4.mp4" sw={1080} sh={1440} from={165} region={{x: 570, y: 440, w: 354, h: 420}} w={750} h={890} filter={GRADE} />
              </Sequence>
            ) : (
              <Crop src="assets/Studio-Painters-3x4.mp4" sw={1080} sh={1440} from={90} region={{x: 505, y: 395, w: 430, h: 510}} w={750} h={890} filter={GRADE} />
            )}
          </div>
        </div>
      </AbsoluteFill>
      <Sub text="I’m Bons, a writer and painter" at={40} until={150} />
    </Ground>
  );
};

/* 360-480: step back until the painting is locked into the grid. */
const Watercolor: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground c={OBSIDIAN}>
      <AbsoluteFill style={{transform: `translateY(${tw(f, 0, 120, 32, 0, editorial)}px) scale(${tw(f, 0, 120, 1.08, 1, editorial)})`, transformOrigin: '540px 765px'}}>
        <Grid cols={[60, 147, 933, 1020]} rows={[240, 1290]} color={ALABASTER} />
        <div style={boxStyle({x: 148, y: 241, w: 785, h: 1049})}>
          <OffthreadVideo muted src={staticFile('assets/Watercolor-Study-3x4-V2.post.mp4')} style={{width: 785, height: 1049, filter: GRADE, transform: `scale(${tw(f, 0, 120, 1.04, 1, editorial)})`}} />
        </div>
      </AbsoluteFill>
      <Sub text="who builds custom sites and tools." at={4} until={120} />
    </Ground>
  );
};

/* 480-660 */
const Hospitality: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground c={ALABASTER}>
      {f < 64 ? <CounterPlate src="assets/Cover-Pulo-Sereno.png" pan={[0.8, 0]} panDur={44} /> : (
        <Sequence from={64} layout="none"><div style={boxStyle(PLATE)}><OffthreadVideo muted src={staticFile('ui/rates.mp4')} style={{width: 960, height: 1050}} /></div></Sequence>
      )}
      <Sub text="So resorts get direct bookings" at={12} until={106} color={OBSIDIAN} />
      <Sub text="before the first *DM.*" at={106} until={180} color={OBSIDIAN} />
    </Ground>
  );
};

/* 660-852: press +20 g on the live build, then follow the price to the plate. */
const Kitchen: React.FC = () => {
  const f = useCurrentFrame();
  const u = f - 62;
  const camX = tw(u, 26, 40, 0, 565, (t) => t * t * (3 - 2 * t));
  const h = 1050 * tw(u, 66, 64, 1, 1.03, linear);
  const k = h / 720;
  return (
    <Ground c={OBSIDIAN}>
      {f < 62 ? <CounterPlate src="assets/Cover-BatchCraft.jpg" pan={[1, 0]} panDur={42} /> : (
        <Sequence from={62} layout="none">
          <div style={boxStyle(PLATE)}>
            <OffthreadVideo muted src={staticFile('ui/costing.mp4')} style={{position: 'absolute', width: 1280 * k, height: h, maxWidth: 'none', left: -camX * k, top: (1050 - h) / 2}} />
          </div>
        </Sequence>
      )}
      <Sub text="Kitchens know their prep and costs" at={14} until={119} />
      <Sub text="before the doors open." at={119} until={192} />
    </Ground>
  );
};

/* 852-1080 */
const Civic: React.FC = () => {
  const f = useCurrentFrame();
  const kp = {x: 60, y: 495, w: 960, h: 540};
  const punch = f < 132 ? tw(f, 72, 60, 1, 1.04, linear) : tw(f, 184, 44, 1.04, 1.4);
  return (
    <Ground c={ALABASTER}>
      {f < 72 ? (
        <>
          <Cover src="assets/Cover-Ang-Saligan.jpg" x={0.985} scale={tw(f, 0, 42, 1.14, 1.06)} />
          <Sequence from={42} layout="none">
            <Shear ground={ALABASTER} scaleIn><Cover src="assets/Cover-Project-GABAY.jpg" x={0.98} scale={1} /></Shear>
          </Sequence>
        </>
      ) : (
        <>
          <Grid cols={[60, 1019]} rows={[240, 494, 1035, 1289]} color={OBSIDIAN} opacity={0.35} />
          <div style={boxStyle(kp)}>
            <div style={{width: 960, height: 540, transform: `scale(${punch})`, transformOrigin: f < 132 ? '66% 34%' : '50% 82%'}}>
              {f < 132 ? (
                <Sequence from={72} layout="none"><OffthreadVideo muted src={staticFile('assets/kp_quest_new.mp4')} startFrom={72} style={{width: 960, height: 540}} /></Sequence>
              ) : (
                <Sequence from={132} layout="none"><OffthreadVideo muted src={staticFile('assets/kp_quest_new.mp4')} startFrom={474} style={{width: 960, height: 540}} /></Sequence>
              )}
            </div>
          </div>
        </>
      )}
      <Sub text="At minsan, alam mo na ang *kailangan*" at={21} until={149} color={OBSIDIAN} />
      <Sub text="bago ka pa *pumila.*" at={149} until={228} color={OBSIDIAN} />
    </Ground>
  );
};
const Cover: React.FC<{src: string; x: number; scale: number}> = ({src, x, scale}) => (
  <div style={boxStyle(PLATE)}>
    <Img src={staticFile(src)} style={{width: 960, height: 1050, objectFit: 'cover', objectPosition: `${x * 100}% 50%`, transform: `scale(${scale})`, transformOrigin: '60% 40%'}} />
  </div>
);

/* 1080-1230: Primitive D. Six snaps, 25 frames apart. */
const SNAPS = [
  {src: 'assets/Cover-LaundryLane.jpg', col: 0, row: 0},
  {src: 'laundry', col: 1, row: 1},
  {src: 'assets/Cover-AtelierBook.jpg', col: 1, row: 0},
  {src: 'assets/Cover-BuildQuote.png', col: 0, row: 1},
  {src: 'assets/Cover-Jukebox.jpg', col: 0, row: 0},
  {src: 'assets/Cover-Project-BANTAY.jpg', col: 1, row: 1},
];
const Strobe: React.FC = () => {
  const f = useCurrentFrame();
  const W = 800;
  const H = 450;
  return (
    <Ground c={ALABASTER}>
      <Grid cols={[60, 220, 860, 1019]} rows={[315, 765, 1215]} color={OBSIDIAN} />
      {SNAPS.map((s, i) => {
        const at = i * 25;
        const nextSame = SNAPS.findIndex((n, j) => j > i && n.row === s.row);
        const end = nextSame === -1 ? 150 : nextSame * 25;
        if (f < at || f >= end) return null;
        const dx = tw(f, at, 50, s.col ? 14 : -14, s.col ? -6 : 6, linear);
        return (
          <div key={i} style={{...boxStyle({x: s.col ? 220 : 60, y: s.row ? 765 : 315, w: W, h: H})}}>
            <div style={{position: 'absolute', left: -20, top: 0, width: W + 40, height: H, transform: `translateX(${dx}px)`}}>
              {s.src === 'laundry' ? (
                <Sequence from={at} layout="none"><OffthreadVideo muted src={staticFile('assets/showcases_joined.mp4')} startFrom={2823} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 100%'}} /></Sequence>
              ) : (
                <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              )}
            </div>
          </div>
        );
      })}
      <Sub text="Different problems, different experiences." at={32} until={150} color={OBSIDIAN} />
    </Ground>
  );
};

const display: React.CSSProperties = {position: 'absolute', left: 60, width: 960, fontFamily: SERIF, color: ALABASTER, letterSpacing: '-0.02em'};
/* 1230-1512 */
const Type: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground c={OBSIDIAN}>
      <div style={{position: 'absolute', left: 60, top: 640, height: 3, width: f < 120 ? tw(f, 4, 30, 0, 960) : tw(f, 120, 22, 960, 0), background: VERMILION}} />
      <div style={{...display, top: 690, fontSize: 142, lineHeight: 1.08}}>
        {f < 134 ? (<><Mask at={26} out={118}>One creative</Mask><Mask at={40} out={121}>perspective.</Mask></>) : null}
      </div>
      <div style={{...display, top: 640, fontSize: 118, lineHeight: 1.12}}>
        {f >= 134 ? (<><Mask at={150}>What should</Mask><Mask at={164}>your next project</Mask><Mask at={194}>make possible?</Mask></>) : null}
      </div>
    </Ground>
  );
};

/* 1512-1770 */
const Stinger: React.FC = () => {
  const f = useCurrentFrame();
  const push = tw(f, 0, 78, 1, 1.05, linear);
  const warm = `${GRADE} sepia(0.12) brightness(1.06)`;
  return (
    <Ground c={OBSIDIAN}>
      {f < 78 ? (
        <OffthreadVideo muted src={staticFile('assets/Ganache-Macro.fit.mp4')} playbackRate={0.95} style={{width: 1080, height: 1920, filter: warm, transform: `scale(${push})`}} />
      ) : f < 133 ? (
        <Sequence from={78} layout="none">
          <OffthreadVideo muted src={staticFile('assets/Ganache-Flash.fit.mp4')} style={{width: 1080, height: 1920, filter: warm, transform: `scale(${tw(f, 78, 55, 1.72, 1.6)})`, transformOrigin: '62% 30%'}} />
        </Sequence>
      ) : (
        <Sequence from={133} layout="none"><CounterPlate src="assets/Cover-Mer-Nels.jpg" pan={[1, 0]} panDur={92} /></Sequence>
      )}
      <Sub text="And this next one—" at={24} until={133} />
      <Sub text="chances are, you’ve had a *slice* of it." at={133} until={258} />
    </Ground>
  );
};

/* 1770-1920 */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const line: React.CSSProperties = {fontFamily: SERIF, color: OBSIDIAN, textAlign: 'left'};
  return (
    <Ground c={ALABASTER}>
      <div style={{position: 'absolute', left: 60, top: 560, width: 960, ...line, fontSize: 164, letterSpacing: '-0.03em', lineHeight: 1.05}}>
        <Mask at={2}>G. STUDIO<span style={{color: VERMILION}}>.</span></Mask>
      </div>
      <div style={{position: 'absolute', left: 60, top: 800, height: 1, width: tw(f, 10, 30, 0, 960), background: OBSIDIAN}} />
      <div style={{position: 'absolute', left: 60, top: 860, width: 960, ...line}}>
        <Mask at={24} style={{fontSize: 74, lineHeight: 1.2, letterSpacing: '-0.01em'}}>COMMENT “PREVIEW”</Mask>
        <Mask at={32} style={{fontSize: 45, lineHeight: 1.4}}>for a free backwards concept of your site</Mask>
      </div>
      <div style={{position: 'absolute', left: 60, top: 1090, width: 960, ...line, fontSize: 34, letterSpacing: '0.06em', lineHeight: 1.4}}>
        <Mask at={44}>OR TAP THE LINK IN BIO</Mask>
      </div>
    </Ground>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: OBSIDIAN}}>
    <Cut from={0} to={152} name="Graphite"><Graphite /></Cut>
    <Cut from={120} to={210} name="A · Pulo hero"><Shear><PuloHero /></Shear></Cut>
    <Cut from={210} to={360} name="B · Hands"><Hands /></Cut>
    <Cut from={360} to={480} name="B · Step back"><Watercolor /></Cut>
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
