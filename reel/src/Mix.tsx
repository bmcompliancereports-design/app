import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {SFX} from './sfx';

/** Unlevelled mix; scripts/mix.sh turns it into sfx/master.wav. */
export const Mix: React.FC = () => (
  <>
    <Audio src={staticFile('assets/vo_backwards_30s.mp3')} />
    <Audio src={staticFile('sfx/music.wav')} />
    {SFX.map((s) => <Sequence key={s.at} from={s.at}><Audio src={staticFile(`sfx/${s.file}.wav`)} /></Sequence>)}
  </>
);
