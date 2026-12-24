/* State B. One wheel, two printings. F516–527 the page moves to the registered position; F528 hard cut; F529–539 the announcement settles on the plate.
   Same wheel centre and same diameter on both sides of the cut. Nothing inside either picture moves. */
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {CARBON, IVORY, Page, Rules, prog} from '../system';
import {NewspaperHeadline} from './NewspaperHeadline';
import {ANN, HUB_ANN, annAt} from './registration';
export const Announcement: React.FC<{settle: number}> = ({settle}) => { const c = annAt(settle);
  return <Img src={staticFile('art/announcement.png')} style={{position: 'absolute', left: 0, top: 0, width: ANN.w, height: ANN.h, transformOrigin: '0 0', transform: `translate(${c.x - (HUB_ANN.x - ANN.x) * c.k}px, ${c.y - (HUB_ANN.y - ANN.y) * c.k}px) scale(${c.k})`}} />; };
export const ArtworkMatchCut: React.FC<{cut: number; children?: React.ReactNode}> = ({cut, children}) => {
  const f = useCurrentFrame();
  if (f < cut) return <NewspaperHeadline push={prog(f, cut - 13, 12)} />;
  return <Page bg={IVORY}><Rules ink={CARBON} rows={[10]} /><Announcement settle={prog(f, cut, 11)} />{children}</Page>;
};
