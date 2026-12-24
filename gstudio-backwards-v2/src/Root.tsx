import React from 'react';
import {Composition} from 'remotion';
import {Cut, LENGTH, SUB, Sub} from './Cut';
export const Root = () => <><Composition id="Cut" component={Cut} width={1080} height={1920} fps={60} durationInFrames={LENGTH} />
  <Composition id="Sub" component={Sub} width={1080} height={1920} fps={60} durationInFrames={SUB.length} /></>;
