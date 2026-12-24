/* A finished picture set down in the world of its own project: the photograph fills the film frame, the work lies on it on a matted sheet. The caption line stays where it is in the whole film. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {ORIGIN, drift} from './camera';
import {Page, Rect, Win, useCurrentFrame} from './system';
const K = 0.86, PIN = 1512, MAT: Rect = [36, 252, 1008, 1388];
/** page coordinates → film coordinates */
export const onX = (x: number) => 540 + (x - 540) * K, onY = (y: number) => PIN + (y - PIN) * K;
export const onSheet = ([x, y, w, h]: Rect): Rect => [onX(x), onY(y), w * K, h * K];
const M = onSheet(MAT);
export const Place: React.FC<{src: string; from: number; bg: string; low?: number; children: React.ReactNode}> = ({src, from, bg, low = 1, children}) => { const z = drift(useCurrentFrame(), from);
  return <Page bg={bg}><div style={{position: 'absolute', inset: 0, transformOrigin: `${ORIGIN[0]}px ${ORIGIN[1]}px`, transform: `scale(${z})`}}><Img src={staticFile(`wall/${src}.jpg`)} style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '540px 0', transform: `scale(${low})`}} /></div>
    <div style={{position: 'absolute', left: M[0], top: M[1], width: M[2], height: M[3], boxShadow: '0 22px 80px rgba(0,0,0,.5), 0 2px 10px rgba(0,0,0,.3)'}} />
    <Win r={M}><div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${onX(0)}px, ${onY(0)}px) scale(${K})`}}><Page bg={bg}>{children}</Page></div></Win></Page>; };
