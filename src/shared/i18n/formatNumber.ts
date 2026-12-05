import { Language, t } from './i18n';

/** "8,410" */
export const formatNumber = (n: number) =>
  n.toLocaleString(Language.NUMBER_LOCALE);

/** A number already rounded for display, with the language's decimal mark: "78.2", or "78,2". */
export const formatDecimal = (n: number | string) =>
  String(n).replace('.', t('date.decimal'));
