import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import {Cut, LENGTH} from './Cut';
export const Root = () => <><Composition id="Cut" component={Cut} width={1080} height={1920} fps={60} durationInFrames={LENGTH} /><Composition id="Backwards32" component={Film} width={1080} height={1920} fps={60} durationInFrames={2160} /></>;
