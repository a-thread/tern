import { en, resources } from './resources';
import { commonFoodNamesFor } from './content';
import { Lang } from './i18n';
import type { CommonFood } from '../../domain/common-foods/models/commonFoods';
import { commonFoodsSeed } from '../../domain/common-foods/commonFoods.seed';
import { MigrationRoute } from '../../domain/waypoints/models/migrationRoute';
import { NetherlandsRoute } from '../../domain/waypoints/models/netherlandsRoute';
import { TERN_FACTS } from '../../today/components/WeekStrip/utils/ternFacts';
import { routeStops as esStops } from './es/routeStops';
import { ternFacts as esFacts } from './es/ternFacts';
import { routeStops as ptStops } from './pt/routeStops';
import { ternFacts as ptFacts } from './pt/ternFacts';

const stops = [...MigrationRoute.STOPS, ...NetherlandsRoute.STOPS];

describe.each([
  ['Spanish', esFacts, esStops],
  ['Portuguese', ptFacts, ptStops],
])('%s', (_, facts, text) => {
  it('has every tern fact, so the fact of the day matches its place in the list', () => {
    expect(facts).toHaveLength(TERN_FACTS.length);
    expect(facts.every((f) => f.trim().length > 0)).toBe(true);
  });

  it('has every stop of both routes, with as many facts as the English', () => {
    expect(Object.keys(text).sort()).toEqual(stops.map((s) => s.id).sort());
    for (const s of stops)
      expect(text[s.id].facts).toHaveLength(s.facts.length);
  });
});

const names = (s: string) =>
  [...s.matchAll(/\{\{(\w+)\}\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',');
const flat = (o: object, p = ''): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'string'
      ? [[p + k, v] as [string, string]]
      : flat(v, `${p}${k}.`),
  );

describe.each(['es', 'pt'] as const)('%s text', (lang) => {
  it('keeps every value the English passes in, and leaves nothing empty', () => {
    const theirs = new Map(flat(resources[lang].translation));
    for (const [key, english] of flat(en)) {
      const text = theirs.get(key) ?? '';
      // A 24-hour clock writes {{hour24}} where the English has {{hour}}.
      expect([key, names(text).replace('hour24', 'hour')]).toEqual([
        key,
        names(english),
      ]);
      if (english.trim())
        expect([key, text.trim().length > 0]).toEqual([key, true]);
    }
  });
});

describe.each([Lang.Es, Lang.Pt])('%s common food names', (lang) => {
  // Run scripts/translateCommonFoods.ts when this fails after a rebuild of the list.
  it('has a name for every common food, by id, and nothing else', () => {
    const foods = [
      ...(require('../../domain/common-foods/commonFoods.json') as CommonFood[]),
      ...commonFoodsSeed,
    ];
    const names = commonFoodNamesFor(lang)!;
    expect(Object.keys(names).sort()).toEqual(foods.map((f) => f.id).sort());
    for (const f of foods) {
      expect([f.id, names[f.id].name.trim().length > 0]).toEqual([f.id, true]);
      expect([f.id, !!names[f.id].detail]).toEqual([f.id, !!f.detail]);
    }
  });
});
