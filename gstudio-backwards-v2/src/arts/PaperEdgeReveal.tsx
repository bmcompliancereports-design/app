/* A sheet laid over the page from the top. Its lower edge is a real paper edge: slightly uneven, with a thin fibre line. Flat to camera. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {prog} from '../system';
const wob = (x: number) => 3.1 * Math.sin(x * 0.021 + 1.3) + 1.7 * Math.sin(x * 0.067 + 0.4) + 1.1 * Math.sin(x * 0.19 + 2.2);   // fixed profile, ±6 px: the edge does not shimmer
const edge = (y: number, up = 0) => Array.from({length: 91}, (_, i) => `${i * 12}px ${(y - up + wob(i * 12)).toFixed(2)}px`);
export const PaperEdgeReveal: React.FC<{at: number; dur?: number; children: React.ReactNode}> = ({at, dur = 12, children}) => {
  const p = prog(useCurrentFrame(), at - 1, dur), y = -10 + 1940 * p;
  if (p >= 1) return <>{children}</>;
  return <>
    <div style={{position: 'absolute', inset: 0, background: '#C9C2B6', clipPath: `polygon(0 0, 1080px 0, ${edge(y).reverse().join(', ')})`}} />
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, 1080px 0, ${edge(y, 2).reverse().join(', ')})`}}>{children}</div></>;
};
