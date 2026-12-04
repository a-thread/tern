import { initialSettings } from './appSettings';
import { joinSettings } from './joinSettings';
import { newMedication } from './medication';
import { Onboarding } from './onboarding';

const account = {
  ...initialSettings,
  firstName: 'Maya',
  stepGoal: 4800,
  onboarding: Onboarding.DONE,
  medications: [newMedication('Iron', 'iron')],
};
const phone = {
  ...initialSettings,
  stepGoal: 9000,
  onboarding: Onboarding.DONE,
};

describe('joinSettings', () => {
  it("keeps the account's own when the phone has nothing to add", () => {
    expect(joinSettings(phone, account)).toBe(account);
    expect(joinSettings(null, account)).toBe(account);
  });

  it("adds the phone's medications, each once", () => {
    const joined = joinSettings(
      {
        ...phone,
        medications: [
          newMedication('Iron', 'iron'),
          newMedication('Vitamin D', 'd'),
        ],
      },
      account,
    );
    expect(joined.medications?.map((m) => m.name)).toEqual([
      'Iron',
      'Vitamin D',
    ]);
    expect(joined).toMatchObject({ firstName: 'Maya', stepGoal: 4800 });
  });

  it('copes with malformed medications on either side', () => {
    const broken = { medications: {} } as unknown as typeof phone;
    expect(joinSettings({ ...phone, ...broken }, account)).toBe(account);
    const holes = { medications: [null] } as unknown as typeof phone;
    expect(
      joinSettings(
        { ...phone, medications: [newMedication('Vitamin D', 'd')] },
        { ...account, ...holes },
      ).medications,
    ).toHaveLength(1);
  });

  it("takes the phone's finished setup over one the account left halfway, but not its name", () => {
    const joined = joinSettings(phone, {
      ...account,
      onboarding: Onboarding.NEW,
    });
    expect(joined).toMatchObject({ firstName: 'Maya', stepGoal: 9000 });
    expect(joined.onboarding?.wizardDone).toBe(true);
    expect(joined.medications).toHaveLength(1);
  });
});
