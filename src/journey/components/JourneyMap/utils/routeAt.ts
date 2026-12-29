import {
  Milestones,
  type RouteMilestone,
} from '@/domain/waypoints/models/milestone';
import { JourneyMapShapes, type MapShape } from '../models/journeyMapShapes';

/** A spot on the drawn route: where it is, how far along the line, and which way it heads. */
export type RoutePoint = {
  x: number;
  y: number;
  length: number;
  /** Degrees clockwise from east. */
  angle: number;
};

/** How many points the route has: the colony, then `LEG_POINTS` for each leg. */
export const routePointCount = (shape: MapShape) => shape.route.length / 2;

/**
 * The fractional point index at `progress` (0 to 1) through a migration. Legs are spaced by
 * their stops' waypoint totals, so a long leg takes as many waypoints as it says.
 */
export function routeIndex(
  progress: number,
  stops: readonly RouteMilestone[] = Milestones.STOPS,
): number {
  const w =
    Math.min(Math.max(progress, 0), 1) * stops[stops.length - 1].waypoints;
  const n = JourneyMapShapes.LEG_POINTS;
  for (let i = 0; i < stops.length; i++) {
    const from = i === 0 ? 0 : stops[i - 1].waypoints;
    const to = stops[i].waypoints;
    if (w <= to) return (i + (w - from) / (to - from)) * n;
  }
  return stops.length * n;
}

export const stopIndex = (i: number) => (i + 1) * JourneyMapShapes.LEG_POINTS;

export function pointAt(shape: MapShape, index: number): RoutePoint {
  const last = routePointCount(shape) - 1;
  const at = Math.min(Math.max(index, 0), last);
  const i = Math.min(Math.floor(at), last - 1);
  const k = at - i;
  const [x0, y0, x1, y1] = shape.route.slice(i * 2, i * 2 + 4);
  return {
    x: x0 + (x1 - x0) * k,
    y: y0 + (y1 - y0) * k,
    length: shape.lengths[i] + (shape.lengths[i + 1] - shape.lengths[i]) * k,
    angle: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI,
  };
}

export function nearestStop(
  shape: MapShape,
  x: number,
  y: number,
  stops: readonly unknown[] = Milestones.STOPS,
): number {
  let best = 0;
  let bestDistance = Infinity;
  stops.forEach((_, i) => {
    const p = pointAt(shape, stopIndex(i));
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestDistance) {
      best = i;
      bestDistance = d;
    }
  });
  return best;
}

export function routePath(shape: MapShape): string {
  const r = shape.route;
  let d = `M${r[0]},${r[1]}`;
  for (let i = 2; i < r.length; i += 2) d += `L${r[i]},${r[i + 1]}`;
  return d;
}
