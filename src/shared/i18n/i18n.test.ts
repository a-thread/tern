import { t } from './i18n';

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
