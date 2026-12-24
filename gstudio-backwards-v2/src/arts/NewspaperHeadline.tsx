/* State A. The supplied newspaper page, its own letters re-broken into three lines (tools/art.py). `push` 0 → 1 is the move to the match-cut position. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {HUB, NEWS_K, NEWS_X, NEWS_Y, newsAt} from './registration';
export const NewspaperHeadline: React.FC<{push?: number}> = ({push = 0}) => {
  const c = newsAt(push), z = c.k / NEWS_K, hx = NEWS_X + HUB.x * NEWS_K, hy = NEWS_Y + HUB.y * NEWS_K;
  return <Img src={staticFile('art/newspaper_page.png')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${c.x - hx * z}px, ${c.y - hy * z}px) scale(${z})`}} />;
};
