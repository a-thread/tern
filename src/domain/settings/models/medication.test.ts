import {
  cleanMedName,
  mergeMedications,
  newMedication,
  validateMedName,
  MedicationLimits,
} from './medication';

describe('validateMedName', () => {
  it('accepts a name', () => {
    expect(validateMedName('Iron')).toBeNull();
  });

  it('rejects empty and over-long names', () => {
    expect(validateMedName('   ')).not.toBeNull();
    expect(
      validateMedName('x'.repeat(MedicationLimits.MAX_NAME_LENGTH + 1)),
    ).not.toBeNull();
    expect(
      validateMedName('x'.repeat(MedicationLimits.MAX_NAME_LENGTH)),
    ).toBeNull();
  });

  it('allows a name already tracked, for one taken more than once a day', () => {
    expect(validateMedName('Vitamin D')).toBeNull();
  });
});

describe('cleanMedName / newMedication', () => {
  it('trims and collapses spaces', () => {
    expect(cleanMedName('  Vitamin   D  ')).toBe('Vitamin D');
  });

  it('starts at the default time with no reminder, tracked from the day it is added', () => {
    expect(newMedication(' Iron ', 'id1', '2026-11-15')).toEqual({
      id: 'id1',
      name: 'Iron',
      at: 480,
      frequency: 'daily',
      weekday: 1,
      remind: false,
      since: '2026-11-15',
    });
  });
});

describe('mergeMedications', () => {
  it('keeps well-formed entries and drops junk', () => {
    const merged = mergeMedications([
      {
        id: 'a',
        name: ' Iron ',
        at: 600,
        remind: true,
        frequency: 'weekly',
        weekday: 5,
      },
      { id: 'a', name: 'Duplicate id', at: 600 },
      { id: 'b', name: '', at: 600 },
      { name: 'No id' },
      null,
      { id: 'c', name: 'Bad time', at: 9999, remind: 'yes' },
    ]);
    expect(merged).toEqual([
      {
        id: 'a',
        name: 'Iron',
        at: 600,
        frequency: 'weekly',
        weekday: 5,
        remind: true,
      },
      {
        id: 'c',
        name: 'Bad time',
        at: 480,
        frequency: 'daily',
        weekday: 1,
        remind: false,
      },
    ]);
  });

  it('keeps a start day only when it is a day', () => {
    const [kept, dropped] = mergeMedications([
      { id: 'a', name: 'Iron', since: '2026-11-15' },
      { id: 'b', name: 'Zinc', since: 'yesterday' },
    ]);
    expect(kept.since).toBe('2026-11-15');
    expect(dropped).not.toHaveProperty('since');
  });

  it('treats anything that is not a list as empty', () => {
    expect(mergeMedications(undefined)).toEqual([]);
    expect(mergeMedications('nope')).toEqual([]);
  });
});
