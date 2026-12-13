import { formatDecimal } from './formatNumber';

/**
 * A typed figure, or NaN. "1,200" is twelve hundred where the language groups thousands that
 * way; any other comma is a decimal mark, since a phone's keypad may offer only that.
 */
export function parseTyped(text: string): number {
  const group = formatDecimal('.') === '.' ? ',' : '.';
  const grouped = new RegExp(`^[1-9]\\d{0,2}(\\${group}\\d{3})+(?!\\d)`);
  const plain = grouped.test(text.trim()) ? text.split(group).join('') : text;
  return parseFloat(plain.replace(',', '.'));
}
