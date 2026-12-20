import React from 'react';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { radius } from '@shared/theme';
import { RestScenes, type ScenePose } from '@/today/models/restScene';
import {
  Driftwood,
  DriftwoodDefs,
} from '../../../RestScene/components/Driftwood/Driftwood';
import { SceneCanvas } from '../../../RestScene/models/sceneCanvas';

const { WIDTH, HEIGHT } = SceneCanvas;

/** The scene's art: a violet night with a moon, still and quiet. */
class UnwellScene {
  static readonly SKY = { top: '#2E2650', horizon: '#6B5B9A' };
  static readonly WATER = { top: '#4A3F7A', bottom: '#241E40' };
  static readonly MOON = {
    x: 214,
    y: 32,
    r: 11,
    disc: '#E5E0EF',
    cut: '#2E2650',
  };
  static readonly GLOW = '#CFC9E3';
}

/** Everything but the tern, for one pose. */
export function UnwellBackdrop({ pose }: { pose: ScenePose }) {
  const { MOON } = UnwellScene;
  // Rises from the water as the tern lands (and sets as it leaves), then floats a little.
  const rise = (1 - pose.dusk) * (RestScenes.HORIZON - MOON.y + MOON.r * 2);
  const moonY = MOON.y + rise + 1.5 * Math.sin((2 * Math.PI * pose.clock) / 12);
  return (
    <Svg width='100%' height='100%' viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <Defs>
        <ClipPath id='unwellClip'>
          <Rect x={0} y={0} width={WIDTH} height={HEIGHT} rx={radius.md} />
        </ClipPath>
        <LinearGradient id='unwellSky' x1='0' y1='0' x2='0' y2='1'>
          <Stop offset='0' stopColor={UnwellScene.SKY.top} />
          <Stop offset='1' stopColor={UnwellScene.SKY.horizon} />
        </LinearGradient>
        <LinearGradient id='unwellWater' x1='0' y1='0' x2='0' y2='1'>
          <Stop offset='0' stopColor={UnwellScene.WATER.top} />
          <Stop offset='1' stopColor={UnwellScene.WATER.bottom} />
        </LinearGradient>
        <DriftwoodDefs />
      </Defs>

      <G clipPath='url(#unwellClip)'>
        <Rect
          x={0}
          y={0}
          width={WIDTH}
          height={RestScenes.HORIZON}
          fill='url(#unwellSky)'
        />
        {SceneCanvas.STARS.map((star, i) => (
          <Circle
            key={`star-${i}`}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={SceneCanvas.PAPER}
            opacity={pose.starOpacity * (pose.twinkle[i] ?? 1)}
          />
        ))}

        <Circle
          cx={MOON.x}
          cy={moonY}
          r={MOON.r * 1.6 * pose.haloScale}
          fill={UnwellScene.GLOW}
          opacity={pose.haloOpacity * 0.18}
        />
        <Circle cx={MOON.x} cy={moonY} r={MOON.r} fill={MOON.disc} />
        <Circle
          cx={MOON.x + 5}
          cy={moonY - 3}
          r={MOON.r * 0.9}
          fill={MOON.cut}
          opacity={0.9}
        />

        <Rect
          x={0}
          y={RestScenes.HORIZON}
          width={WIDTH}
          height={HEIGHT - RestScenes.HORIZON}
          fill='url(#unwellWater)'
        />
        {SceneCanvas.RIPPLES.map((line, i) => (
          <Line
            key={`ripple-${i}`}
            x1={line.x1 + (pose.ripple[i] ?? 0)}
            y1={line.y}
            x2={line.x2 + (pose.ripple[i] ?? 0)}
            y2={line.y}
            stroke={UnwellScene.GLOW}
            strokeWidth={0.8}
            opacity={0.2}
          />
        ))}

        <Driftwood lap={pose.ripple[1] ?? 0} float={pose.driftwood} />
      </G>
    </Svg>
  );
}
