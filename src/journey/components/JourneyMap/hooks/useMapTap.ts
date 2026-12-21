import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { type GestureResponderEvent } from 'react-native';

import { type RouteMilestone } from '@/domain/waypoints/models/milestone';
import { MapLayout } from '../models/mapLayout';
import { type MapZoom, toMap } from '../utils/mapZoom';
import { nearestStop, type pointAt } from '../utils/routeAt';
import { type TappedStop } from '../utils/stopLabel';

/** A tap on the map names the nearest stop; a quick second tap zooms out or back in. */
export function useMapTap({
  zoom,
  shape,
  scale,
  stops,
  tapPoint,
  moving,
  toggleWhole,
  setTapped,
}: {
  zoom: MapZoom;
  shape: Parameters<typeof pointAt>[0];
  scale: number;
  stops: readonly RouteMilestone[];
  tapPoint: (e: GestureResponderEvent) => { x: number; y: number };
  moving: () => boolean;
  toggleWhole: () => void;
  setTapped: Dispatch<SetStateAction<TappedStop | null>>;
}) {
  const lastTap = useRef<{ at: number; x: number; y: number } | null>(null);
  // What a held single tap reads when it goes off: the map as it is then, not as it was tapped.
  const current = useRef({ zoom, shape, scale });
  current.current = { zoom, shape, scale };
  const heldTap = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (heldTap.current) clearTimeout(heldTap.current);
    },
    [],
  );

  return (e: GestureResponderEvent) => {
    const at = tapPoint(e);
    const now = Date.now();
    const prev = lastTap.current;
    lastTap.current = { at: now, ...at };
    if (heldTap.current) clearTimeout(heldTap.current);
    heldTap.current = null;
    // A second tap close by, soon after, zooms out to the whole route, or back in to the leg.
    if (
      prev &&
      now - prev.at < MapLayout.DOUBLE_TAP_MS &&
      Math.hypot(at.x - prev.x, at.y - prev.y) < MapLayout.DOUBLE_TAP_SLOP
    ) {
      lastTap.current = null;
      setTapped(null);
      toggleWhole();
      return;
    }
    // Waits out a possible double tap, and ignores taps while the map is moving.
    heldTap.current = setTimeout(() => {
      heldTap.current = null;
      if (moving()) return;
      const map = current.current;
      const spot = toMap(map.zoom, at);
      const stop = nearestStop(
        map.shape,
        spot.x / map.scale,
        spot.y / map.scale,
        stops,
      );
      setTapped((was) => ({ stop, tap: (was?.tap ?? 0) + 1 }));
    }, MapLayout.DOUBLE_TAP_MS);
  };
}
