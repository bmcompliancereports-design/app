import React from 'react';
import {Composition} from 'remotion';
import {Mix} from './Mix';
import {Reel} from './Reel';

export const Root: React.FC = () => (
  <>
    <Composition id="GSTUDIO-FINAL" component={Reel} width={1080} height={1920} fps={60} durationInFrames={1920} />
    <Composition id="Mix" component={Mix} width={1080} height={1920} fps={60} durationInFrames={1920} />
  </>
);
