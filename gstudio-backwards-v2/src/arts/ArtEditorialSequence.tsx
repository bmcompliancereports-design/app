/* F420–F629. Printed page → match cut → recognition → the plate becomes a website. One continuous composition. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ArtworkMatchCut} from './ArtworkMatchCut';
import {AwardRecognition} from './AwardRecognition';
import {NewspaperHeadline} from './NewspaperHeadline';
import {PaperEdgeReveal} from './PaperEdgeReveal';
export const ArtEditorialSequence: React.FC<{under?: React.ReactNode}> = ({under}) => {
  const f = useCurrentFrame();
  if (f < 516) return <>{f < 432 && under}<PaperEdgeReveal at={420}><NewspaperHeadline /></PaperEdgeReveal></>;
  return <ArtworkMatchCut cut={528}>{f >= 539 && <AwardRecognition at={540} />}</ArtworkMatchCut>;
};
