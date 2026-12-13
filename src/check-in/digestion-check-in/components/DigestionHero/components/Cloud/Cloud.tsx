import React from 'react';
import Svg, { Circle, G, Rect } from 'react-native-svg';

import { SkyGrid } from '../../models/skyLayer';

export function Cloud({
  x,
  y,
  scale,
  color,
}: {
  x: number;
  y: number;
  scale: number;
  color: string;
}) {
  return (
    <Svg width='100%' height='100%' viewBox={SkyGrid.VIEW}>
      <G transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
        <Circle cx={0} cy={0} r={16} />
        <Circle cx={20} cy={-9} r={21} />
        <Circle cx={41} cy={1} r={15} />
        <Rect y={0} width={41} height={16} />
      </G>
    </Svg>
  );
}
