import React from 'react';
import { AbsoluteFill, Composition, continueRender, delayRender } from 'remotion';
import { Film } from './Film';
import fonts from './fonts.json';
import georgia from './georgia.local.json'; // licensed font, git-ignored: build it with scripts/georgia.py

const h = delayRender('fonts');
const css = ([...fonts, ...georgia] as unknown as [string, string, { style?: string; weight?: string }][]).map(([n, b, d]) => { const f = new FontFace(n, Uint8Array.from(atob(b), (c) => c.charCodeAt(0)), d); document.fonts.add(f); return f.load(); });
Promise.all(css).then(() => continueRender(h));

const Proxy: React.FC = () => <AbsoluteFill><div style={{ width: 1080, height: 1920, transform: 'scale(.5)', transformOrigin: '0 0', position: 'absolute' }}><Film /></div></AbsoluteFill>;
export const Root: React.FC = () => <>
  <Composition id="OneThread" component={Film} width={1080} height={1920} fps={60} durationInFrames={2100} />
  <Composition id="Proxy" component={Proxy} width={540} height={960} fps={30} durationInFrames={1050} />
</>;
