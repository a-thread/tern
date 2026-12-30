import { paced, type Sky } from './flightPaths';
import { sampleTrack, type Track } from './flightTrack';
import type { Group } from './migration';

// Kept between screens: the app shows several loading screens in a row as it starts.
const flown = new WeakMap<Group, { sky: string; tracks: Track[] }>();

/** The track of each bird in the group over a sky of this size. */
export function groupTracks(group: Group, { width, height }: Sky): Track[] {
  const sky = `${width}x${height}`;
  const last = flown.get(group);
  if (last?.sky === sky) return last.tracks;
  const path = paced(group.path({ width, height }));
  const tracks = group.birds.map((bird) =>
    sampleTrack({ ...group, path }, bird),
  );
  flown.set(group, { sky, tracks });
  return tracks;
}
