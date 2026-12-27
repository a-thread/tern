import {
  needsEstimate,
  TargetAccess,
  targetAccess,
  TargetNote,
  targetNote,
  TargetPrompt,
  targetPrompt,
  type PromptSettings,
} from './targetPrompt';

const WEEK = '2026-10-26';

const settings: PromptSettings = {
  trackFood: true,
  trackCalories: true,
  trackWeight: true,
  adaptTarget: true,
  showCalories: true,
  askAim: false,
  calorieTarget: 2100,
  lastSuggestionWeek: null,
  onboarding: { estimateOfferHidden: false },
};

const PLUS = { unlocked: true, locked: false };
const NO_PLUS = { unlocked: false, locked: true };
const UNKNOWN = { unlocked: false, locked: false };

const advice = {
  suggestion: 2000,
  heldBack: false,
  cutsHeld: false,
  paceGap: null,
};

const prompt = (
  access: TargetAccess,
  over: Partial<Parameters<typeof targetPrompt>[0]> = {},
) =>
  targetPrompt({
    access,
    settings,
    advice,
    holding: false,
    week: WEEK,
    ...over,
  });

describe('targetAccess', () => {
  it('needs calories and weight tracked, whatever the plan', () => {
    for (const key of ['trackFood', 'trackCalories', 'trackWeight']) {
      expect(targetAccess({ ...settings, [key]: false }, NO_PLUS)).toBe(
        TargetAccess.NotTracked,
      );
    }
  });

  it('follows Plus, then the switch', () => {
    const off = { ...settings, adaptTarget: false };
    expect(targetAccess(settings, NO_PLUS)).toBe(TargetAccess.Locked);
    expect(targetAccess(settings, UNKNOWN)).toBe(TargetAccess.Checking);
    expect(targetAccess(settings, PLUS)).toBe(TargetAccess.On);
    expect(targetAccess(off, PLUS)).toBe(TargetAccess.Off);
  });
});

describe('needsEstimate', () => {
  const declined = {
    ...settings,
    onboarding: { ...settings.onboarding, estimateOfferHidden: true },
  };

  it('reads the log when on, or while it can still be offered', () => {
    expect(needsEstimate(TargetAccess.On, declined)).toBe(true);
    expect(needsEstimate(TargetAccess.Locked, settings)).toBe(true);
    expect(needsEstimate(TargetAccess.Off, settings)).toBe(true);
  });

  it('otherwise leaves it alone', () => {
    expect(needsEstimate(TargetAccess.Locked, declined)).toBe(false);
    expect(needsEstimate(TargetAccess.Checking, settings)).toBe(false);
    expect(needsEstimate(TargetAccess.NotTracked, settings)).toBe(false);
  });
});

describe('targetPrompt', () => {
  it('offers it to someone without Plus or with the switch off', () => {
    expect(prompt(TargetAccess.Locked)).toBe(TargetPrompt.Offer);
    expect(prompt(TargetAccess.Off)).toBe(TargetPrompt.Offer);
  });

  it('does not offer before the log is enough, or while cuts are held', () => {
    expect(prompt(TargetAccess.Locked, { advice: null })).toBe(
      TargetPrompt.None,
    );
    expect(
      prompt(TargetAccess.Locked, { advice: { ...advice, cutsHeld: true } }),
    ).toBe(TargetPrompt.None);
  });

  it('asks for an aim before suggesting anything', () => {
    expect(
      prompt(TargetAccess.On, {
        settings: { ...settings, askAim: true },
        advice: null,
      }),
    ).toBe(TargetPrompt.PickAim);
  });

  it('suggests a target worth changing to, once a week', () => {
    expect(prompt(TargetAccess.On)).toBe(TargetPrompt.Suggestion);
    expect(
      prompt(TargetAccess.On, {
        settings: { ...settings, lastSuggestionWeek: WEEK },
      }),
    ).toBe(TargetPrompt.None);
    expect(
      prompt(TargetAccess.On, { advice: { ...advice, suggestion: 2100 } }),
    ).toBe(TargetPrompt.None);
  });

  it('says nothing to someone unwell or hiding calories', () => {
    for (const access of [TargetAccess.Locked, TargetAccess.On]) {
      expect(prompt(access, { holding: true })).toBe(TargetPrompt.None);
      expect(
        prompt(access, { settings: { ...settings, showCalories: false } }),
      ).toBe(TargetPrompt.None);
    }
  });

  it('says nothing while Plus is being checked or nothing is tracked', () => {
    expect(prompt(TargetAccess.Checking)).toBe(TargetPrompt.None);
    expect(prompt(TargetAccess.NotTracked)).toBe(TargetPrompt.None);
  });
});

describe('targetNote', () => {
  const note = (over: Partial<Parameters<typeof targetNote>[0]> = {}) =>
    targetNote({
      prompt: TargetPrompt.None,
      settings,
      advice: { ...advice, suggestion: 2100 },
      holding: false,
      week: WEEK,
      ...over,
    });
  const answered = { ...settings, lastSuggestionWeek: WEEK };

  it('says the target fits when there is nothing worth changing', () => {
    expect(note()).toBe(TargetNote.Fits);
    expect(note({ settings: answered })).toBe(TargetNote.Fits);
  });

  it('waits for next week once a different target was answered', () => {
    expect(note({ settings: answered, advice })).toBe(TargetNote.NextWeek);
  });

  it('says when a cut is held back, answered or not', () => {
    const held = { ...advice, heldBack: true };
    expect(note({ advice: held })).toBe(TargetNote.CutHeldBack);
    expect(note({ settings: answered, advice: held })).toBe(
      TargetNote.CutHeldBack,
    );
  });

  it('says nothing beside a suggestion, an aim to pick or an unwell day', () => {
    expect(note({ prompt: TargetPrompt.Suggestion })).toBe(TargetNote.None);
    expect(note({ settings: { ...settings, askAim: true } })).toBe(
      TargetNote.None,
    );
    expect(note({ holding: true })).toBe(TargetNote.None);
    expect(note({ advice: null })).toBe(TargetNote.None);
  });
});
