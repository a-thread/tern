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
import { mix } from '@shared/utils/color';
import { RestScenes, type ScenePose } from '@/today/models/restScene';
import { Driftwood, DriftwoodDefs } from './components/Driftwood/Driftwood';
import { SceneCanvas } from '../../models/sceneCanvas';

const { WIDTH, HEIGHT } = SceneCanvas;

/**
 * Everything but the tern, for one pose. `scenery` runs from the rest day's dusk (0) to an unwell
 * day's violet night (1), so the sky can change while the tern stays on the log.
 */
export function SceneBackdrop({
  pose,
  scenery = 0,
}: {
  pose: ScenePose;
  scenery?: number;
}) {
  const { NIGHT, MOON } = RestScenes;
  // The extra 24 takes the sun the rest of the way under the water as the sky turns violet.
  const sunY = RestScenes.SUN_DAY_Y + pose.sunDrop + scenery * 24;
  const sun = 1 - scenery;
  const skyTop = mix(pose.sky.top, NIGHT.skyTop, scenery);
  const skyHorizon = mix(pose.sky.horizon, NIGHT.skyHorizon, scenery);
  // The moon rises as the sky turns, and sets as it leaves; it floats 1.5 units over 12 s.
  const up = scenery * pose.dusk;
  const moonY =
    MOON.y +
    (1 - up) * (RestScenes.HORIZON - MOON.y + MOON.radius * 2) +
    1.5 * Math.sin((2 * Math.PI * pose.clock) / 12);

  return (
    <Svg width='100%' height='100%' viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <Defs>
        <ClipPath id='canvasClip'>
          <Rect x={0} y={0} width={WIDTH} height={HEIGHT} rx={radius.md} />
        </ClipPath>
        <LinearGradient id='restSky' x1='0' y1='0' x2='0' y2='1'>
          <Stop offset='0' stopColor={skyTop} />
          <Stop offset='1' stopColor={skyHorizon} />
        </LinearGradient>
        <LinearGradient id='restWater' x1='0' y1='0' x2='0' y2='1'>
          <Stop
            offset='0'
            stopColor={mix(pose.water.top, NIGHT.waterTop, scenery)}
          />
          <Stop
            offset='1'
            stopColor={mix(pose.water.bottom, NIGHT.waterBottom, scenery)}
          />
        </LinearGradient>
        <DriftwoodDefs />
      </Defs>

      <G clipPath='url(#canvasClip)'>
        <Rect
          x={0}
          y={0}
          width={WIDTH}
          height={RestScenes.HORIZON}
          fill='url(#restSky)'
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
          cx={SceneCanvas.SUN_X}
          cy={sunY}
          r={SceneCanvas.HALO_RADIUS * pose.haloScale}
          fill={RestScenes.SUN.glow}
          opacity={pose.haloOpacity * 0.4 * sun}
        />
        <Circle
          cx={SceneCanvas.SUN_X}
          cy={sunY}
          r={RestScenes.SUN_RADIUS}
          fill={RestScenes.SUN.disc}
          opacity={0.9 * sun}
        />

        <Circle
          cx={MOON.x}
          cy={moonY}
          r={MOON.radius * 1.6 * pose.haloScale}
          fill={MOON.glow}
          opacity={pose.haloOpacity * 0.18 * up}
        />
        <Circle cx={MOON.x} cy={moonY} r={MOON.radius} fill={MOON.disc} />
        <Circle
          cx={MOON.x + 5}
          cy={moonY - 3}
          r={MOON.radius * 0.9}
          fill={mix(skyTop, skyHorizon, MOON.y / RestScenes.HORIZON)}
        />

        <Rect
          x={0}
          y={RestScenes.HORIZON}
          width={WIDTH}
          height={HEIGHT - RestScenes.HORIZON}
          fill='url(#restWater)'
        />
        {SceneCanvas.SHIMMER.map((line, i) => (
          <WaterLine
            key={`shimmer-${i}`}
            line={line}
            drift={pose.shimmer[i] ?? 0}
            color={RestScenes.SUN.disc}
            width={1}
            opacity={0.35 * sun}
          />
        ))}
        {SceneCanvas.RIPPLES.map((line, i) => (
          <WaterLine
            key={`ripple-${i}`}
            line={line}
            drift={pose.ripple[i] ?? 0}
            color={SceneCanvas.PAPER}
            width={0.8}
            opacity={0.15}
          />
        ))}

        <Driftwood lap={pose.ripple[1] ?? 0} float={pose.driftwood} />
      </G>
    </Svg>
  );
}

/** A level line of light on the water, drifted sideways by `drift`. */
function WaterLine({
  line,
  drift,
  color,
  width,
  opacity,
}: {
  line: { x1: number; x2: number; y: number };
  drift: number;
  color: string;
  width: number;
  opacity: number;
}) {
  return (
    <Line
      x1={line.x1 + drift}
      y1={line.y}
      x2={line.x2 + drift}
      y2={line.y}
      stroke={color}
      strokeWidth={width}
      opacity={opacity}
    />
  );
}
