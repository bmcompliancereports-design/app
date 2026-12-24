/* State B. One wheel, two printings, one movement: F618 → F642, the picture changes at F630 while the wheel is travelling.
   Both sides read the same path (registration.ts), so neither slows down for the cut. Nothing inside either picture moves. */
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {CARBON, IVORY, Page, Rules, prog, GEO} from '../system';
import {NewspaperHeadline} from './NewspaperHeadline';
import {ANN, HUB_ANN, wheelAt} from './registration';
export const wheelPath = (f: number) => prog(f, 618, 24, GEO);
export const Announcement: React.FC<{p: number}> = ({p}) => { const c = wheelAt(p);
  return <Img src={staticFile('art/announcement.png')} style={{position: 'absolute', left: 0, top: 0, width: ANN.w, height: ANN.h, transformOrigin: '0 0', transform: `translate(${c.x - (HUB_ANN.x - ANN.x) * c.k}px, ${c.y - (HUB_ANN.y - ANN.y) * c.k}px) scale(${c.k})`}} />; };
export const ArtworkMatchCut: React.FC<{cut: number; children?: React.ReactNode}> = ({cut, children}) => {
  const f = useCurrentFrame(), p = wheelPath(f);
  if (f < cut) return <NewspaperHeadline p={p} />;
  return <Page bg={IVORY}><Rules ink={CARBON} rows={[10]} /><Announcement p={p} />{children}</Page>;
};
