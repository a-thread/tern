import React from 'react';
import { Path } from 'react-native-svg';

import { useTheme } from '@shared/theme/useTheme';
import { type MapShape } from '../../models/journeyMapShapes';

/** Memoised so the ~30 fps flight doesn't redraw the coastline. Lines thin by `k` (zoom). */
export const MapBase = React.memo(function MapBase({
  shape,
  path,
  lap,
  k,
}: {
  shape: MapShape;
  /** The whole route, as an SVG path. */
  path: string;
  /** Which migration this is: a finished one stays underneath; the first shows the way dashed. */
  lap: number;
  k: number;
}) {
  const { colors } = useTheme();
  return (
    <>
      {shape.sphere ? (
        <Path
          d={shape.sphere}
          fill={colors.mapSea}
          stroke={colors.mapGrid}
          strokeWidth={1 / k}
        />
      ) : null}
      <Path
        d={shape.graticule}
        fill='none'
        stroke={colors.mapGrid}
        strokeWidth={0.6 / k}
      />
      <Path d={shape.land} fill={colors.mapLand} />
      {lap > 1 ? (
        <Path
          d={path}
          fill='none'
          stroke={colors.routePast}
          strokeWidth={1.6 / k}
        />
      ) : (
        <Path
          d={path}
          fill='none'
          stroke={colors.routeAhead}
          strokeWidth={1.2 / k}
          strokeDasharray={`${3 / k} ${4 / k}`}
        />
      )}
    </>
  );
});
