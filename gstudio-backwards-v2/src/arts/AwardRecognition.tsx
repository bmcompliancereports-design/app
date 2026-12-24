/* State C. The recognition, set small under the work. Clipped vertical reveal in 12 frames, then nothing moves. */
import React from 'react';
import {CARBON, Line, U} from '../system';
export const BURGUNDY = '#5F0513';                     // sampled from the newspaper's rules
export const AwardRecognition: React.FC<{at: number}> = ({at}) => <>
  <Line runs={[{t: 'FIRST PLACE'}]} base={48 * U} size={84} em={0.01} in_={at - 1} dur={10} color={CARBON} />
  <Line runs={[{t: 'UP Painters’ Club'}]} font="ScriptText" base={50 * U} size={32} in_={at} dur={10} color={CARBON} />
  <Line runs={[{t: '‘No Matter What I Wear’', stress: true}, {t: ' Roulette'}]} font="ScriptText" base={53 * U} size={44} in_={at + 1} dur={10} color={CARBON} stress={BURGUNDY} /></>;
