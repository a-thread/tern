import React from 'react';
import { Circle } from 'react-native-svg';

import { useTheme } from '@shared/theme/useTheme';
import { type RouteMilestone } from '@/domain/waypoints/models/milestone';
import { pointAt, stopIndex } from '../../utils/routeAt';

/** A dot per stop: filled where the tern has been, ringed ahead, and big for the next. */
export function StopDots({
  shape,
  stops,
  next,
  k,
  trail,
}: {
  shape: Parameters<typeof pointAt>[0];
  stops: readonly RouteMilestone[];
  /** Index of the next stop, or -1 once the route is done. */
  next: number;
  /** The map's zoom: dots keep their size on screen, so they're drawn this much smaller. */
  k: number;
  trail: string;
}) {
  const { colors } = useTheme();
  return (
    <>
      {stops.map((stop, i) => {
        const p = pointAt(shape, stopIndex(i));
        const reached = i < next || next < 0;
        if (i === next)
          return (
            <Circle
              key={stop.id}
              cx={p.x}
              cy={p.y}
              r={4 / k}
              fill={colors.sun}
            />
          );
        if (reached)
          return (
            <Circle key={stop.id} cx={p.x} cy={p.y} r={2.6 / k} fill={trail} />
          );
        return (
          <Circle
            key={stop.id}
            cx={p.x}
            cy={p.y}
            r={2.6 / k}
            fill='none'
            stroke={colors.routeAhead}
            strokeWidth={1.2 / k}
          />
        );
      })}
    </>
  );
}
