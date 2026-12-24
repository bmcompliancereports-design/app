/* Printed page → match cut → recognition. The painting closes underneath while the paper is already on its way down. */
import React from 'react';
import {useCurrentFrame} from '../system';
import {ArtworkMatchCut} from './ArtworkMatchCut';
import {AwardRecognition} from './AwardRecognition';
import {NewspaperHeadline} from './NewspaperHeadline';
import {PaperEdgeReveal} from './PaperEdgeReveal';
export const PAPER = 499;                               // first frame of the paper edge
export const ArtEditorialSequence: React.FC<{under?: React.ReactNode}> = ({under}) => {
  const f = useCurrentFrame();
  if (f < 618) return <>{f < PAPER + 12 && under}<PaperEdgeReveal at={PAPER}><NewspaperHeadline /></PaperEdgeReveal></>;
  return <ArtworkMatchCut cut={630}><AwardRecognition at={635} out={724} /></ArtworkMatchCut>;
};
