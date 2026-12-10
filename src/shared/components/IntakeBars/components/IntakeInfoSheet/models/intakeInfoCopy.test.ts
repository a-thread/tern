import { FiberMinimumSource } from '@/domain/settings/models/fiberMinimum';
import { IntakeInfoKind, intakeInfoCopy } from './intakeInfoCopy';

describe('intakeInfoCopy', () => {
  it('explains protein as a minimum only when it is set as one', () => {
    const min = intakeInfoCopy(IntakeInfoKind.Macros, {
      proteinAsMinimum: true,
    });
    expect(min.points[0]).toMatch(/Protein is a minimum/);
    const guide = intakeInfoCopy(IntakeInfoKind.Macros, {
      proteinAsMinimum: false,
    });
    expect(guide.points[0]).toBe(
      'Protein, carbs and fat are all guides to fill toward.',
    );
  });

  it('describes the percentages without assuming a calorie target', () => {
    const copy = intakeInfoCopy(IntakeInfoKind.Macros, {
      proteinAsMinimum: true,
    });
    expect(copy.points.join(' ')).not.toMatch(/calorie target/);
  });

  it('carries the split, which the card no longer shows', () => {
    const copy = intakeInfoCopy(IntakeInfoKind.Macros, {
      proteinAsMinimum: true,
      split: { protein: 23, carbs: 50, fat: 27 },
    });
    expect(copy.points.join(' ')).toMatch(
      /Your split is 23% protein, 50% carbs and 27% fat/,
    );
    expect(copy.action).toBe('Change your targets');
  });

  it('explains fiber only while it is shown, by where its minimum comes from', () => {
    const fiber = (source: FiberMinimumSource) =>
      intakeInfoCopy(IntakeInfoKind.Macros, {
        proteinAsMinimum: true,
        fiber: { minimum: 22, source },
      }).points.join(' ');
    expect(
      intakeInfoCopy(IntakeInfoKind.Macros, {
        proteinAsMinimum: true,
      }).points.join(' '),
    ).not.toMatch(/Fiber/);
    expect(fiber(FiberMinimumSource.CalorieTarget)).toMatch(
      /Fiber is a minimum too: 22 g, set from your calorie target/,
    );
    expect(fiber(FiberMinimumSource.CalorieTarget)).toMatch(
      /Many foods don't list fiber/,
    );
    expect(fiber(FiberMinimumSource.Guideline)).not.toMatch(/calorie target/);
    expect(fiber(FiberMinimumSource.ByHand)).toMatch(/which you set/);
  });
});
