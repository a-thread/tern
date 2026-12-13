import { inAppLanguage } from '@shared/i18n/content';
import { Lang, Language } from '@shared/i18n/i18n';
import { MigrationRoute } from '@/domain/waypoints/models/migrationRoute';
import { NetherlandsRoute } from '@/domain/waypoints/models/netherlandsRoute';
import { postmarkLines } from './postmark';

describe('postmarkLines', () => {
  it('prints a stop in capitals, without a leading The', () => {
    expect(postmarkLines('The North Atlantic stopover')).toEqual([
      'NORTH',
      'ATLANTIC',
      'STOPOVER',
    ]);
  });

  it('keeps short words together on a line', () => {
    expect(postmarkLines('Cape Verde')).toEqual(['CAPE VERDE']);
    expect(postmarkLines('Iceland')).toEqual(['ICELAND']);
  });

  it('never runs past three lines', () => {
    expect(
      postmarkLines('One two three four five six seven eight nine'),
    ).toHaveLength(3);
  });
});

describe.each([Lang.Es, Lang.Pt])('postmarkLines in %s', (lang) => {
  beforeAll(() => Language.change(lang));
  afterAll(() => Language.change(Lang.En));

  it('keeps every word of every stop, bar a leading article', () => {
    const stops = inAppLanguage([
      ...MigrationRoute.STOPS,
      ...NetherlandsRoute.STOPS,
    ]);
    for (const { name } of stops) {
      const lines = postmarkLines(name);
      expect(lines.length).toBeLessThanOrEqual(3);
      const whole = name.toUpperCase();
      expect(whole.endsWith(lines.join(' '))).toBe(true);
      expect(whole.length - lines.join(' ').length).toBeLessThanOrEqual(4);
    }
  });
});
