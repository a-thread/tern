import { groupTracks } from './groupTracks';
import { Migration } from './migration';

const [group] = Migration.GROUPS;
const sky = { width: 390, height: 844 };

describe('groupTracks', () => {
  it('works out a line once for a sky, and again when the sky changes', () => {
    const tracks = groupTracks(group, sky);
    expect(tracks).toHaveLength(group.birds.length);
    expect(groupTracks(group, { ...sky })).toBe(tracks);
    expect(groupTracks(group, { width: 844, height: 390 })).not.toBe(tracks);
  });
});
