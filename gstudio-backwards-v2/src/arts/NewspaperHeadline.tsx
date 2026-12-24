/* State A. The supplied newspaper page, its own letters re-broken into three lines (tools/art.py). `p` is the shared path to the announcement. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {HUB, NEWS_K, NEWS_X, NEWS_Y, REG, wheelAt} from './registration';
export const NewspaperHeadline: React.FC<{p?: number}> = ({p = 0}) => {
  const c = wheelAt(p), z = c.k * REG.k / NEWS_K, hx = NEWS_X + HUB.x * NEWS_K, hy = NEWS_Y + HUB.y * NEWS_K;
  return <Img src={staticFile('art/newspaper_page.png')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 2300, transformOrigin: '0 0', transform: `translate(${c.x - hx * z}px, ${c.y - hy * z}px) scale(${z})`}} />;
};
