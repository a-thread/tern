import { sampleTrack } from './flightTrack';
import { Migration } from './migration';

const sky = { width: 390, height: 844 };

describe('Migration', () => {
  // The loading screen is often up for only a second or two.
  it('has most of every line on screen from the start', () => {
    Migration.GROUPS.forEach((group) => {
      const path = group.path(sky);
      const seen = group.birds.filter((bird) => {
        const { x } = sampleTrack({ ...group, path }, bird);
        return x[0] > 0 && x[0] < sky.width;
      });
      expect(seen.length).toBeGreaterThan(group.birds.length / 2);
    });
  });
});
