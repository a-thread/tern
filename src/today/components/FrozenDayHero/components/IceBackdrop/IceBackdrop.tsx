import React from 'react';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

import { radius } from '@shared/theme';
import { RestScenes, type ScenePose } from '@/today/models/restScene';
import { SceneCanvas } from '@/today/components/RestScene/models/sceneCanvas';
import { IceFloe } from './components/IceFloe/IceFloe';

const { WIDTH, HEIGHT } = SceneCanvas;

const FLAKES = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 47 + 11) % (WIDTH + 14),
  start: (i * 53) % HEIGHT,
  fall: 7 + (i % 3) * 3,
  r: 0.7 + (i % 3) * 0.3,
}));

/** A polar night with an ice floe: everything but the tern, for one pose. */
export function IceBackdrop({ pose }: { pose: ScenePose }) {
  const { clock } = pose;
  const sway = 10 * Math.sin((2 * Math.PI * clock) / 14);

  return (
    <Svg width='100%' height='100%' viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <Defs>
        <ClipPath id='iceClip'>
          <Rect x={0} y={0} width={WIDTH} height={HEIGHT} rx={radius.md} />
        </ClipPath>
        <LinearGradient id='iceSky' x1='0' y1='0' x2='0' y2='1'>
          <Stop offset='0' stopColor='#14283A' />
          <Stop offset='0.65' stopColor='#2C5566' />
          <Stop offset='1' stopColor='#8FBCC6' />
        </LinearGradient>
        <LinearGradient id='iceSea' x1='0' y1='0' x2='0' y2='1'>
          <Stop offset='0' stopColor='#3F7282' />
          <Stop offset='1' stopColor='#173040' />
        </LinearGradient>
      </Defs>

      <G clipPath='url(#iceClip)'>
        <Rect width={WIDTH} height={RestScenes.HORIZON} fill='url(#iceSky)' />
        {SceneCanvas.STARS.map((star, i) => (
          <Circle
            key={`star-${i}`}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={SceneCanvas.PAPER}
            opacity={pose.twinkle[i]}
          />
        ))}

        {/* Aurora */}
        <G transform={`translate(${sway} 0)`} fill='none' strokeLinecap='round'>
          <Path
            d='M-20 40C30 12 80 46 130 26S220 10 285 30'
            stroke='#7FD8C4'
            strokeWidth={9}
            opacity={0.22}
          />
          <Path
            d='M-20 48C40 26 90 54 140 36S220 24 285 40'
            stroke='#A9CAD2'
            strokeWidth={5}
            opacity={0.3}
          />
        </G>

        {/* Icebergs on the horizon */}
        <Path d='M0 82L22 66L34 72L52 56L70 74L84 82Z' fill='#B9D6DD' />
        <Path d='M52 56L70 74L84 82H52Z' fill='#8FB4C0' />
        <Path
          d='M186 82L202 70L214 74L228 62L246 72L260 68V82Z'
          fill='#A5C8D2'
        />

        <Rect
          y={RestScenes.HORIZON}
          width={WIDTH}
          height={HEIGHT - RestScenes.HORIZON}
          fill='url(#iceSea)'
        />
        {SceneCanvas.RIPPLES.map((line, i) => (
          <Line
            key={`ripple-${i}`}
            x1={line.x1 + pose.ripple[i]}
            y1={line.y}
            x2={line.x2 + pose.ripple[i]}
            y2={line.y}
            stroke='#DDEEF1'
            strokeWidth={0.9}
            opacity={0.3}
          />
        ))}

        <IceFloe float={pose.driftwood} />

        {FLAKES.map((flake, i) => {
          const fallen = (flake.start + clock * flake.fall) % (HEIGHT + 8);
          return (
            <Circle
              key={`flake-${i}`}
              cx={flake.x - fallen * 0.1}
              cy={fallen - 4}
              r={flake.r}
              fill='#FFFFFF'
              opacity={0.85}
            />
          );
        })}
      </G>
    </Svg>
  );
}
