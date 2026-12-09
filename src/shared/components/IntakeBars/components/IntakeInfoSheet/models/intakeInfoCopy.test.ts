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
      /follows your calorie target: 14 g for every 1,000 calories/,
    );
    expect(fiber(FiberMinimumSource.Guideline)).not.toMatch(/calorie target/);
    expect(fiber(FiberMinimumSource.ByHand)).toMatch(/Yours is 22 g/);
  });
});
