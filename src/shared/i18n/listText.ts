import { t } from './i18n';

/** "a and b and c", or with `or`; one item alone. */
export const listText = (
  items: readonly (string | number)[],
  word: 'and' | 'or',
) =>
  items
    .map(String)
    .reduce((first, next) => t(`shared.list.${word}`, { first, next }));
