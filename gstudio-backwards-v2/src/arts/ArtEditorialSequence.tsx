/* Printed page → match cut → recognition. The painting closes underneath while the paper is already on its way down. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ArtworkMatchCut} from './ArtworkMatchCut';
import {AwardRecognition} from './AwardRecognition';
import {NewspaperHeadline} from './NewspaperHeadline';
import {PaperEdgeReveal} from './PaperEdgeReveal';
export const PAPER = 418;                               // first frame of the paper edge
export const ArtEditorialSequence: React.FC<{under?: React.ReactNode}> = ({under}) => {
  const f = useCurrentFrame();
  if (f < 498) return <>{f < PAPER + 12 && under}<PaperEdgeReveal at={PAPER}><NewspaperHeadline /></PaperEdgeReveal></>;
  return <ArtworkMatchCut cut={510}><AwardRecognition at={515} out={581} /></ArtworkMatchCut>;
};
