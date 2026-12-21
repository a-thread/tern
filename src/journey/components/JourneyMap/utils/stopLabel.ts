import { t } from '@shared/i18n/i18n';
import { type RouteMilestone } from '@/domain/waypoints/models/milestone';
import { MapLayout } from '../models/mapLayout';
import { type MapZoom, toFrame } from './mapZoom';
import { pointAt, stopIndex } from './routeAt';

/** `tap` counts taps, so tapping the same stop again keeps its name up for longer. */
export type TappedStop = { stop: number; tap: number };

/** Where a tapped stop's name goes, or null when it is zoomed out of view. */
export function stopLabel({
  tapped,
  zoom,
  shape,
  scale,
  width,
  frameHeight,
  stops,
  next,
}: {
  tapped: TappedStop | null;
  zoom: MapZoom;
  shape: Parameters<typeof pointAt>[0];
  scale: number;
  width: number;
  frameHeight: number;
  stops: readonly RouteMilestone[];
  next: number;
}): { text: string; left: number; top: number } | null {
  if (!tapped) return null;
  // Where the stop shows in the frame, zoomed or not.
  const stopAt = pointAt(shape, stopIndex(tapped.stop));
  const shown = toFrame(zoom, { x: stopAt.x * scale, y: stopAt.y * scale });
  if (shown.x < 0 || shown.x > width || shown.y < 0 || shown.y > frameHeight)
    return null;
  const left = Math.min(
    Math.max(shown.x - MapLayout.LABEL_W / 2, 0),
    Math.max(width - MapLayout.LABEL_W, 0),
  );
  // Above the stop, unless that's off the top or under the buttons in the corner.
  const above = shown.y - MapLayout.LABEL_ABOVE;
  const underButtons =
    above < MapLayout.CONTROLS_H &&
    left + MapLayout.LABEL_W > width - MapLayout.CONTROLS_W;
  const name = stops[tapped.stop].name;
  return {
    text: tapped.stop === next ? t('journey.journeyMap.next', { name }) : name,
    left,
    top: above < 4 || underButtons ? shown.y + MapLayout.LABEL_BELOW : above,
  };
}
