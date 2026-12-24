/* A finished picture set down in the world of its own project: the photograph fills the film frame, the work lies on it on a matted sheet. The caption line stays where it is in the whole film. */
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {Page, Rect, Win} from './system';
const K = 0.86, PIN = 1512, MAT: Rect = [36, 252, 1008, 1388];
/** page coordinates → film coordinates */
export const onX = (x: number) => 540 + (x - 540) * K, onY = (y: number) => PIN + (y - PIN) * K;
export const onSheet = ([x, y, w, h]: Rect): Rect => [onX(x), onY(y), w * K, h * K];
const M = onSheet(MAT);
export const Place: React.FC<{src: string; from: number; bg: string; children: React.ReactNode}> = ({src, from, bg, children}) => { const z = 1 + 0.03 * Math.min(1, Math.max(0, (useCurrentFrame() - from) / 170));
  return <Page bg={bg}><Img src={staticFile(`wall/${src}.jpg`)} style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '540px 700px', transform: `scale(${z})`}} />
    <div style={{position: 'absolute', left: M[0], top: M[1], width: M[2], height: M[3], boxShadow: '0 22px 80px rgba(0,0,0,.5), 0 2px 10px rgba(0,0,0,.3)'}} />
    <Win r={M}><div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${onX(0)}px, ${onY(0)}px) scale(${K})`}}><Page bg={bg}>{children}</Page></div></Win></Page>; };
