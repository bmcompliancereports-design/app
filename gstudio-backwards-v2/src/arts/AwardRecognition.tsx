/* State C. The recognition, set small under the work. Three groups, three frames apart, then nothing moves until the website takes the frame. */
import React from 'react';
import {CARBON, Line, U} from '../system';
export const BURGUNDY = '#5F0513';                     // sampled from the newspaper's rules
export const AwardRecognition: React.FC<{at: number; out: number}> = ({at, out}) => <>
  <Line runs={[{t: 'FIRST PLACE'}]} base={48 * U} size={100} em={0.01} in_={at} out={out} dur={10} color={CARBON} />
  <Line runs={[{t: 'UP Painters’ Club'}]} font="ScriptText" base={50.5 * U} size={44} in_={at + 3} out={out + 2} dur={10} color={CARBON} />
  <Line runs={[{t: '‘No Matter What I Wear’', stress: true}, {t: ' Roulette'}]} font="ScriptText" base={53.5 * U} size={56} in_={at + 6} out={out + 4} dur={10} color={CARBON} stress={BURGUNDY} /></>;
