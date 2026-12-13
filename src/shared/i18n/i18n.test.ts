import { Meal } from '@/domain/food/models/foodEntry';
import { mealWord } from '@/domain/food/models/meals';
import {
  clockTime,
  formatLongDate,
  formatShortDate,
  uses24HourClock,
  weekdayLetter,
} from '@shared/utils/date';
import { formatDecimal, formatNumber } from './formatNumber';
import { Lang, Language, t } from './i18n';
import { listText } from './listText';

describe('t', () => {
  it('picks the plural for the count', () => {
    expect(t('trends.notes.days', { count: 1 })).toBe('1 day');
    expect(t('trends.notes.days', { count: 2 })).toBe('2 days');
  });

  it('shows values as they are, without escaping them', () => {
    expect(t('trends.water.valueADay', { amount: `Ben & Jerry's` })).toBe(
      `Ben & Jerry's a day`,
    );
  });
});

describe('listText', () => {
  it('joins every item with the word', () => {
    expect(listText(['walk', 'swim', 'yoga'], 'and')).toBe(
      'walk and swim and yoga',
    );
    expect(listText([1, 2], 'or')).toBe('1 or 2');
  });

  it('leaves one item alone', () => {
    expect(listText(['walk'], 'and')).toBe('walk');
  });
});

describe('numbers', () => {
  it('groups thousands and keeps the decimals given', () => {
    expect(formatNumber(8410)).toBe('8,410');
    expect(formatDecimal('78.2')).toBe('78.2');
    expect(formatDecimal(0)).toBe('0');
  });
});

describe('clockTime', () => {
  it('writes minutes since midnight on a 12-hour clock', () => {
    expect(clockTime(5)).toBe('12:05 am');
    expect(clockTime(12 * 60 + 30)).toBe('12:30 pm');
    expect(clockTime(23 * 60 + 59)).toBe('11:59 pm');
  });
});

describe('mealWord', () => {
  it('says a meal the way a sentence does', () => {
    expect(mealWord(Meal.Lunch)).toBe('lunch');
    expect(mealWord(Meal.Snack)).toBe('snack');
  });
});

describe('Language.change', () => {
  it('tells listeners, so remembered dates are written again', async () => {
    const heard = jest.fn();
    Language.onChange(heard);
    expect(formatShortDate('2026-08-02')).toBe('Aug 2');
    await Language.change(Lang.En);
    expect(heard).toHaveBeenCalled();
    expect(formatShortDate('2026-08-02')).toBe('Aug 2');
  });
});

describe('another language', () => {
  afterEach(() => Language.change(Lang.En));

  it('reads Spanish and Portuguese, plurals and numbers included', async () => {
    await Language.change(Lang.Es);
    expect(t('trends.title')).toBe('Tendencias');
    expect(t('today.stepsHero.dayStreak', { count: 1 })).toBe('Racha de 1 día');
    expect(formatNumber(8410)).toBe('8,410');
    await Language.change(Lang.Pt);
    expect(t('trends.title')).toBe('Tendências');
    expect(t('today.stepsHero.dayStreak', { count: 2 })).toBe(
      'Sequência de 2 dias',
    );
    expect(formatNumber(8410)).toBe('8.410');
    expect(formatDecimal('78.2')).toBe('78,2');
    expect(clockTime(19 * 60 + 5)).toBe('19:05');
  });
});

describe('a weekday inside a sentence', () => {
  afterEach(() => Language.change(Lang.En));

  it('stays lowercase where the language writes it so, and capitalized as a label', async () => {
    // 2026-12-06 is a Sunday.
    expect(formatLongDate('2026-12-06', { inSentence: true })).toBe(
      'Sunday, Dec 6',
    );
    await Language.change(Lang.Es);
    expect(formatLongDate('2026-12-06')).toMatch(/^Domingo/);
    const since = formatLongDate('2026-12-06', { inSentence: true });
    expect(since).toMatch(/^domingo/);
    expect(t('settings.consentSection.youAgreedOnTo', { since })).toMatch(
      /^El domingo/,
    );
    await Language.change(Lang.Pt);
    expect(formatLongDate('2026-12-06', { inSentence: true })).toMatch(
      /^domingo/,
    );
  });
});

describe('weekday letters and clocks', () => {
  afterEach(() => Language.change(Lang.En));

  it('uses each language’s initials and clock', async () => {
    // 2026-12-02 is a Wednesday.
    expect(weekdayLetter('2026-12-02')).toBe('W');
    expect(uses24HourClock()).toBe(false);
    await Language.change(Lang.Es);
    expect(weekdayLetter('2026-12-02')).toBe('X');
    await Language.change(Lang.Pt);
    expect(weekdayLetter('2026-12-02')).toBe('Q');
    expect(uses24HourClock()).toBe(true);
  });
});

describe('a count of one', () => {
  afterEach(() => Language.change(Lang.En));

  const said = () => [
    t('checkIn.noteField.charactersLeft', { count: 1 }),
    t('today.weekStrip.takeTodayAsA', { count: 1 }),
    t('settings.settingsSummary.on', { count: 1 }),
    t('settings.stepGoal.movedDays', { count: 1 }),
  ];

  it('reads as one in every language', async () => {
    expect(said()).toEqual([
      '1 character left',
      'Take today as a rest day · 1 left this week',
      '1 on',
      'Movement made 1 more goal day.',
    ]);
    await Language.change(Lang.Es);
    expect(said()).toEqual([
      'Queda 1 carácter',
      'Tomar hoy como día de descanso · queda 1 esta semana',
      '1 activo',
      'El movimiento sumó 1 día de meta más.',
    ]);
    await Language.change(Lang.Pt);
    expect(said()).toEqual([
      '1 caractere restante',
      'Tornar hoje um dia de descanso · resta 1 nesta semana',
      'Ativos: 1',
      'O movimento garantiu mais 1 dia de meta.',
    ]);
  });
});
