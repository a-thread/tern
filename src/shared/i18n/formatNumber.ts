import { Language } from './i18n';

/** "8,410" */
export const formatNumber = (n: number) =>
  n.toLocaleString(Language.NUMBER_LOCALE);

/** A number already rounded for display, with the language's decimal mark: "78.2", or "78,2". For values under 1,000 (no thousands mark). */
export const formatDecimal = (n: number | string) =>
  String(n).replace(
    '.',
    (1.5).toLocaleString(Language.NUMBER_LOCALE).charAt(1),
  );
