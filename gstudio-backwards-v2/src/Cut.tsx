/* The client's own cut of the film, frame for frame: [first frame here, first frame of the film, length], 60 fps */
import React from 'react';
import {Sequence} from 'remotion';
import {Film} from './Film';
export const CUT: [number, number, number][] = [[0, 0, 488], [488, 447, 100], [588, 605, 94], [682, 765, 1394]];
export const LENGTH = 2076;
export const Cut = () => <>{CUT.map(([a, m, n]) => <Sequence key={a} from={a} durationInFrames={n} layout="none"><Sequence from={-m} layout="none"><Film /></Sequence></Sequence>)}</>;
