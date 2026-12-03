import { Routes } from '../../../src/domain/waypoints/models/routes';
import { routeMilestones } from '../../../src/domain/waypoints/models/milestone';
import { STOP_NAMES, stopName } from './stopNames';

describe('stop names in report emails', () => {
  it('match every stop on every route in the app', () => {
    const app: Record<string, string> = {};
    for (const route of Routes.ALL) {
      for (const stop of routeMilestones(route.id)) app[stop.id] = stop.name;
    }
    expect(STOP_NAMES).toEqual(app);
  });

  it('read a stop id with its lap, and keep an unknown one as it is', () => {
    expect(stopName('1-iceland')).toBe('Iceland');
    expect(stopName('nl-channel')).toBe('The English Channel');
    expect(stopName('somewhere-new')).toBe('somewhere-new');
  });
});
