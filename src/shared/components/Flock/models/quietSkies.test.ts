import { groupTracks } from './groupTracks';
import { QuietSkies } from './quietSkies';

/** How close any bird's middle comes to the top, and how low it reaches, allowing half its size. */
const extent = (groups: typeof QuietSkies.BAND, height: number) => {
  const edges = groups.flatMap((group) =>
    groupTracks(group, { width: 330, height }).flatMap((track, i) => {
      const half = group.birds[i].size / 2;
      return track.y.flatMap((y) => [y - half, y + half]);
    }),
  );
  return { top: Math.min(...edges), bottom: Math.max(...edges) };
};

describe('QuietSkies', () => {
  it("keeps the calm day's birds in the sky, above the water", () => {
    // The scene is 260 x 132 with its horizon at 82.
    const height = (330 * 132) / 260;
    const { top, bottom } = extent(QuietSkies.CALM_SCENE, height);
    expect(top).toBeGreaterThan(0);
    expect(bottom).toBeLessThan((height * 82) / 132);
  });

  it('keeps the whole loop inside the short band', () => {
    const { top, bottom } = extent(QuietSkies.BAND, 96);
    expect(top).toBeGreaterThan(0);
    expect(bottom).toBeLessThan(96);
  });
});
