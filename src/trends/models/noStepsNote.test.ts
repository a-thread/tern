import { HealthAccess } from '../../domain/health/models/healthAccess';
import { noStepsNote } from './noStepsNote';

describe('noStepsNote', () => {
  it('says why steps are missing', () => {
    expect(noStepsNote(HealthAccess.Connected, false)).toMatch(
      /^Reading steps is off/,
    );
    expect(noStepsNote(HealthAccess.NeedsPermission, true)).toMatch(
      /^Connect step data/,
    );
    expect(noStepsNote(HealthAccess.Unavailable, true)).toBe(
      "Steps can't be read on this phone.",
    );
  });
});
