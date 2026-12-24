import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
export const Root = () => <Composition id="Backwards32" component={Film} width={1080} height={1920} fps={60} durationInFrames={1920} />;
