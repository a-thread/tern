import { t } from './i18n';

/** "a and b and c", with `or`, or "a, b, c" with `comma`; one item alone. */
export const listText = (
  items: readonly (string | number)[],
  word: 'and' | 'or' | 'comma',
) =>
  items
    .map(String)
    .reduce((first, next) => t(`shared.list.${word}`, { first, next }));
