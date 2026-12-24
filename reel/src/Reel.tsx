import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ACCENT_ON_LIGHT, ALABASTER, OBSIDIAN, SANS, SNAP, tw} from './theme';
import {Baseline, DRIFT, Dolly, GRADE, Grain, Grid, Hold, Kinetic, MARGIN, PLATE, Pan, Razor, Scrim, Sub, SwissGrid, boxStyle, col} from './primitives';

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
const Still: React.FC<{src: string}> = ({src}) => <Img src={staticFile(src)} style={fill} />;
const Plate: React.FC<{children: React.ReactNode}> = ({children}) => <div style={boxStyle(PLATE)}>{children}</div>;
const WIDE = Math.ceil((PLATE.h * 16) / 9); // a 16:9 source at container height

/* F0-F155 */
const Graphite: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Dolly><Pan w={1200} h={2134} left={-108} top={-107} v={-DRIFT}><Clip src="assets/graphite_15fps.mp4" style={{filter: GRADE}} /></Pan></Dolly>
    <Scrim />
    <Sub text="Most websites start with a template." at={6} until={156} />
  </Ground>
);

/* F150-F269. RED carries the 0.22% scale difference measured at F210, so the bezel holds under 0.5 px. Drift starts at F211. */
const Laptop: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{transform: `translateY(${-150 - DRIFT * Math.max(0, f - 60)}px)`}}>
        <Shot from={0} to={60}><Clip src="assets/laptop_red.cfr.mp4" from={97} style={{transform: 'scale(1.0022)', transformOrigin: '540px 715px'}} /></Shot>
        <Shot from={60} to={120}><Clip src="assets/laptop_vision.cfr.mp4" from={43} /></Shot>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 1560, width: 1080, height: 360, background: 'linear-gradient(rgba(5,5,5,0), #050505 150px)'}} />
      <Sub text="I build *backwards.*" at={6} until={106} />
    </>
  );
};

/* F270-F329 type and cards, F330-F359 live page */
const ESSAYS = [
  {lines: ['Mga Bagay na', 'Naiiwan Kapag Hindi', 'Tayo Nakatingin'], img: 'assets/essay_01.jpg', src: {x: 64, y: 79, w: 401, h: 445}, iw: 1179, ih: 706},
  {lines: ['Ang Mahal ng', 'Libre sa Gobyerno'], img: 'assets/essay_02.jpg', src: {x: 64, y: 83, w: 401, h: 401}, iw: 1179, ih: 752},
  {lines: ['The Myth of', 'Taking the', 'High Road'], img: 'assets/essay_03.jpg', src: {x: 710, y: 96, w: 401, h: 400}, iw: 1172, ih: 741},
];
const ROWS = [252, 588, 924, 1288];
const Essays: React.FC = () => {
  const f = useCurrentFrame();
  const W = 216;
  return (
    <Ground c={OBSIDIAN}>
      <Shot from={0} to={60}>
        <Grid cols={[72, 288, 1007]} rows={ROWS} color={ALABASTER} />
        {ESSAYS.map((e, i) => {
          const t = tw(f, 30 + i * 4, 12, 0, 1, SNAP);
          const top = ROWS[i];
          const k = W / e.src.w;
          return (
            <React.Fragment key={e.img}>
              <div style={{...boxStyle({x: MARGIN, y: top, w: W, h: e.src.h * k}), clipPath: `inset(0 ${100 - t * 100}% 0 0)`}}>
                <Img src={staticFile(e.img)} style={{position: 'absolute', maxWidth: 'none', width: e.iw * k, height: e.ih * k, left: -e.src.x * k, top: -e.src.y * k}} />
              </div>
              {e.lines.map((l, j) => (
                <Baseline key={l} y={top + 84 * (j + 1)} size={72} lead={0.834} style={{fontFamily: SANS, color: ALABASTER, transform: `translateX(${t * 240}px)`}}>
                  <Kinetic text={l} at={i * 7 + j * 4} stagger={3} />
                </Baseline>
              ))}
            </React.Fragment>
          );
        })}
      </Shot>
      <Shot from={60} to={90}>
        <Plate><Clip src="assets/written_word_laptop.mp4" from={620} rate={1.6} style={{height: 'auto', aspectRatio: '464 / 832', top: -330}} /></Plate>
      </Shot>
    </Ground>
  );
};

/* F360-F509. The plate is baked by scripts/painter.py. */
const Painter: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <div style={{position: 'absolute', inset: 0, opacity: 0.42}}>
      <Pan w={1240} h={1920} left={-60} v={0.29}><Clip src="assets/bons_artworks_bg.mp4" from={20} /></Pan>
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(5,5,5,0) 1150px, rgba(5,5,5,0.94) 1350px)'}} />
    <Grid cols={[72, 1007]} rows={[252, 1288]} color={ALABASTER} />
    <Plate><Clip src="assets/bons_painting.v26.mp4" /></Plate>
  </Ground>
);

/* F510-F674. The live page starts where its own scroll already exceeds 0.45 px/frame, so every frame is posterized. */
const Hospitality: React.FC = () => (
  <Ground c={ALABASTER}>
    <Shot from={0} to={30}><Plate><Dolly><Pan w={WIDE} h={PLATE.h} left={-20}><Still src="assets/Cover-Pulo-Sereno.png" /></Pan></Dolly></Plate></Shot>
    <Shot from={30} to={165}><Hold><Plate><Clip src="ui/rates.v23.mp4" from={4} style={{objectPosition: '50% 0%'}} /></Plate></Hold></Shot>
  </Ground>
);

/* F675-F869. Drift runs from F720 to F869; the pan F738-F776 is added to it. */
const Kitchen: React.FC = () => {
  const f = useCurrentFrame() - 45;
  const K = 1.3; // canvas px per page px
  const x = (DRIFT / K) * f + tw(f, 18, 38, 0, 486, (t) => t * t * (3 - 2 * t));
  const page = <Clip src="ui/costing.v23.mp4" from={8} style={{width: 1280 * K, height: 800 * K, maxWidth: 'none'}} />;
  return (
    <Ground c={OBSIDIAN}>
      <Shot from={0} to={45}><Plate><Dolly><Pan w={WIDE} h={PLATE.h} left={-2}><Still src="assets/Cover-BatchCraft.jpg" /></Pan></Dolly></Plate></Shot>
      <Shot from={45} to={195}>
        <Plate><div style={{position: 'absolute', transform: `translateX(${-x * K}px)`}}>{page}</div></Plate>
      </Shot>
    </Ground>
  );
};

/* F870-F1109 */
const Civic: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Shot from={0} to={51}><Plate><Dolly><Pan w={2063} h={1160} left={-1062} top={-16}><Still src="assets/Cover-Ang-Saligan.jpg" /></Pan></Dolly></Plate></Shot>
    <Shot from={45} to={90}><Razor box={PLATE}><Pan w={WIDE} h={PLATE.h} left={-862}><Still src="assets/Cover-Project-GABAY.jpg" /></Pan></Razor></Shot>
    <Shot from={90} to={240}>
      <Grid cols={[72, 1007]} rows={[252, 1288]} color={ALABASTER} />
      <Shot from={0} to={75}><Plate><Dolly><Pan w={WIDE} h={PLATE.h} left={-770}><Clip src="assets/kp_quest_new.mp4" from={72} /></Pan></Dolly></Plate></Shot>
      <Shot from={75} to={150}><Plate><Pan w={WIDE} h={PLATE.h} left={-430}><Clip src="assets/kp_quest_new.mp4" from={510} /></Pan></Plate></Shot>
    </Shot>
  </Ground>
);

/* F1110-F1259. Field bounds are the locked container. */
const APPS = [
  {src: 'laundry', x: col(0), row: 0, left: -60},
  {src: 'assets/Cover-AtelierBook.jpg', x: col(2), row: 1, left: 0},
  {src: 'assets/Cover-BuildQuote.png', x: col(2), row: 0, left: 0},
  {src: 'assets/Cover-Jukebox.jpg', x: col(0), row: 1, left: 0},
  {src: 'assets/Cover-Project-BANTAY.jpg', x: col(0), row: 0, left: 0},
];
const HITS = [0, 22, 45, 60, 90, 120];
const App: React.FC<{src: string; from?: number}> = ({src, from = 0}) =>
  src === 'laundry' ? <Clip src="assets/showcases_joined.mp4" from={2934 + from} rate={0.6} /> : <Still src={src} />;
const PAIR = [{y: 252, h: 504}, {y: 756, h: 532}];
const TRIO = [{y: 252, h: 336}, {y: 616, h: 336}, {y: 980, h: 308}];
const Strobe: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Shot from={0} to={120}>
      <Grid cols={[72, 232, 848, 1007]} rows={[252, 756, 1288]} color={ALABASTER} />
      {APPS.map((a, i) => (
        <Shot key={a.src} from={HITS[i]} to={HITS[Math.min(i + 2, 5)]}>
          <div style={boxStyle({x: a.x, w: 776, ...PAIR[a.row]})}>
            <Pan w={960} h={540} left={a.left} top={(PAIR[a.row].h - 540) / 2}><App src={a.src} /></Pan>
          </div>
        </Shot>
      ))}
    </Shot>
    <Shot from={120} to={150}>
      <Grid cols={[72, 527, 552, 1007]} rows={[252, 588, 616, 952, 980, 1288]} color={ALABASTER} />
      {APPS.map((a, i) => (
        <div key={a.src} style={boxStyle({x: col(i % 2 ? 6 : 0), w: 456, ...TRIO[Math.floor(i / 2)]})}>
          <Pan w={598} h={336} left={i ? 0 : -60} top={i === 4 ? -14 : 0}><App src={a.src} from={40} /></Pan>
        </div>
      ))}
    </Shot>
  </Ground>
);

/* F1260-F1529. Ruled block 448-1064 = 22 of the container's 37 baseline rows = 59.5%. */
const center: React.CSSProperties = {textAlign: 'center', color: ALABASTER};
const Type: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Shot from={0} to={135}>
      <SwissGrid color={ALABASTER} rules={[448, 756, 1064]} />
      <Baseline y={644} size={96} style={center}><Kinetic text="One creative" at={15} ats={[15, 42]} pulse={[78, 134]} /></Baseline>
      <Baseline y={952} size={96} style={center}><Kinetic text="perspective." at={68} pulse={[78, 134]} /></Baseline>
    </Shot>
    <Shot from={135} to={270}>
      <SwissGrid color={ALABASTER} rules={[448, 644, 868, 1064]} />
      <Baseline y={588} size={96} style={center}><Kinetic text="What should" at={0} ats={[0, 10]} pulse={[94, 134]} /></Baseline>
      <Baseline y={784} size={96} style={center}><Kinetic text="your next project" at={22} ats={[22, 37, 50]} pulse={[94, 134]} /></Baseline>
      <Baseline y={1008} size={96} style={center}><Kinetic text="make possible?" at={75} ats={[75, 84]} pulse={[94, 134]} /></Baseline>
    </Shot>
  </Ground>
);

/* F1530-F1769 */
const Stinger: React.FC = () => (
  <Ground c={OBSIDIAN}>
    <Shot from={0} to={60}>
      <Dolly><Clip src="assets/Ganache-Macro.fit.mp4" rate={0.95} style={{filter: 'contrast(1.08) saturate(0.92) sepia(0.06)'}} /></Dolly>
      <Scrim />
    </Shot>
    <Shot from={60} to={240}>
      <Plate><Dolly><Clip src="assets/mernels_store.mp4" from={6} style={{objectPosition: '51% 50%', filter: 'contrast(1.06) saturate(0.92)'}} /></Dolly></Plate>
    </Shot>
  </Ground>
);

/* F1770-F1919. Same 22-row ruled block. */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const ink = {color: OBSIDIAN};
  const pulse: [number, number] = [61, 149];
  return (
    <Ground c={ALABASTER}>
      <SwissGrid color={OBSIDIAN} rules={[448, 672, 1064]} />
      <Baseline y={588} size={96} style={ink}><Kinetic text="G. STUDIO." at={4} stagger={0} dur={12} dot={ACCENT_ON_LIGHT} pulse={pulse} /></Baseline>
      <Baseline y={784} size={80} style={ink}><Kinetic text="COMMENT “PREVIEW”" at={30} pulse={pulse} /></Baseline>
      <Baseline y={868} size={72} style={{...ink, fontStyle: 'italic'}}><Kinetic text="for a free backwards" at={45} stagger={3} dur={8} pulse={pulse} /></Baseline>
      <Baseline y={952} size={72} style={{...ink, fontStyle: 'italic'}}><Kinetic text="concept of your site" at={49} stagger={3} dur={8} pulse={pulse} /></Baseline>
      <Baseline y={1036} size={22} style={ink}>
        <div style={{overflow: 'hidden', height: '1.15em', letterSpacing: '0.02em'}}>
          <div style={{opacity: 1, transform: `translateY(${tw(f, 94, 18, 115, 0, SNAP)}%)`}}>OR TAP THE LINK IN BIO</div>
        </div>
      </Baseline>
    </Ground>
  );
};

const SUBS: [string, number, number][] = [
  ['I’m Bons, a *writer* and *painter*', 256, 368],
  ['who builds custom sites and tools.', 368, 494],
  ['So resorts get direct bookings', 494, 587],
  ['before the first *DM.*', 587, 675],
  ['Kitchens know their prep and costs', 675, 779],
  ['before the doors open.', 779, 870],
  ['At minsan, alam mo na ang *kailangan*', 876, 1001],
  ['bago ka pa *pumila.*', 1001, 1110],
  ['Different problems, different experiences.', 1118, 1260],
  ['And this next one—', 1538, 1634],
  ['chances are, you’ve had a *slice* of it.', 1634, 1770],
];
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const light = f >= 510 && f < 675;
  return <>{SUBS.map(([text, at, until]) => <Sub key={at} text={text} at={at} until={until} {...(light ? {color: OBSIDIAN, accent: ACCENT_ON_LIGHT} : {})} />)}</>;
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: OBSIDIAN}}>
    <Cut from={0} to={156} name="Graphite"><Graphite /></Cut>
    <Cut from={150} to={270} name="Red / Vision"><Razor><Laptop /></Razor></Cut>
    <Cut from={270} to={360} name="Essays"><Essays /></Cut>
    <Cut from={360} to={510} name="Painter"><Painter /></Cut>
    <Cut from={510} to={675} name="Hospitality"><Hospitality /></Cut>
    <Cut from={675} to={870} name="Kitchen"><Kitchen /></Cut>
    <Cut from={870} to={1110} name="Civic"><Civic /></Cut>
    <Cut from={1110} to={1260} name="Strobe"><Strobe /></Cut>
    <Cut from={1260} to={1530} name="Type"><Type /></Cut>
    <Cut from={1530} to={1770} name="Mer-Nel's"><Stinger /></Cut>
    <Cut from={1770} to={1920} name="End card"><EndCard /></Cut>
    <Subs />
    <Grain />
    {/* VO, music and the two wipe sounds, mixed and levelled by scripts/mix.sh */}
    <Audio src={staticFile('sfx/master.wav')} />
  </AbsoluteFill>
);
