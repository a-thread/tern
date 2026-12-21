import React from 'react';
import { G, Image as SvgImage } from 'react-native-svg';

import { TernIcon } from '../../models/ternIcon';

/** Seen from above, so it can turn about its body to face any way it flies. */
export function TernBird({
  x,
  y,
  rotate,
  width,
}: {
  x: number;
  y: number;
  rotate: number;
  width: number;
}) {
  const height = width * TernIcon.RATIO;
  return (
    <G transform={`translate(${x}, ${y}) rotate(${rotate})`}>
      <SvgImage
        href={TernIcon.SOURCE}
        x={-TernIcon.ANCHOR.x * width}
        y={-TernIcon.ANCHOR.y * height}
        width={width}
        height={height}
      />
    </G>
  );
}
