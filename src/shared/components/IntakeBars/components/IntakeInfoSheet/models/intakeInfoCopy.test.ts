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

  it('keeps fiber out of the macros note: it has its own', () => {
    const copy = intakeInfoCopy(IntakeInfoKind.Macros, {
      proteinAsMinimum: true,
      fiber: { minimum: 22, source: FiberMinimumSource.ByHand },
    });
    expect(copy.points.join(' ')).not.toMatch(/Fiber/);
  });

  it('says in two lines why fiber may be missing and where the minimum comes from', () => {
    const fiber = (source: FiberMinimumSource) =>
      intakeInfoCopy(IntakeInfoKind.Fiber, {
        proteinAsMinimum: true,
        fiber: { minimum: 22, source },
      });
    const copy = fiber(FiberMinimumSource.CalorieTarget);
    expect(copy.lead).toMatch(/Many foods don't list fiber/);
    expect(copy.points).toEqual([
      "The % is how much of your 22 g minimum you've reached. It follows your calorie target.",
    ]);
    expect(copy.action).toBe('Change the minimum');
    expect(fiber(FiberMinimumSource.Guideline).points[0]).not.toMatch(
      /calorie target/,
    );
    expect(fiber(FiberMinimumSource.ByHand).points[0]).toMatch(
      /You set it yourself/,
    );
  });
});
