import { MigrationRoute } from '@/domain/waypoints/models/migrationRoute';
import { NetherlandsRoute } from '@/domain/waypoints/models/netherlandsRoute';
import { TERN_FACTS } from '@/today/components/WeekStrip/utils/ternFacts';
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
