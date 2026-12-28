import { portionWordsFor, type PortionWords } from '@shared/i18n/content';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { Language } from '@shared/i18n/i18n';
import { pluralize, singular } from './measure';

class PortionPatterns {
  static readonly SIZED =
    /^(extra large|extra small|small|medium|large|jumbo|miniature|regular) (.+)$/;
  // A label as amountOf stores it: "2 large eggs (100 g)".
  static readonly STORED = /^(\d+(?:\.\d+)?) (.+) \((\d+(?:\.\d+)?) g\)$/;
}

/** "large egg" in the language for `count`; null when a word isn't in its dictionary. */
function translated(
  label: string,
  count: number,
  words: PortionWords,
): string | null {
  const [head, ...notes] = label.split(', ');
  const many = words.many(count);
  let name: string | null = null;
  const noun = words.nouns[head];
  if (noun) name = noun[many ? 1 : 0];
  else {
    const sized = PortionPatterns.SIZED.exec(head);
    const n = sized ? words.nouns[sized[2]] : undefined;
    const size = sized ? words.sizes[sized[1]] : undefined;
    // The size follows the noun and agrees with it: "huevos grandes", "fatia média".
    if (n && size)
      name = `${n[many ? 1 : 0]} ${size[(many ? 2 : 0) + (n[2] ? 1 : 0)]}`;
  }
  const said = notes.map((n) => words.notes[n]);
  return name && said.every(Boolean) ? [name, ...said].join(', ') : null;
}

/** A stored English portion label in the app's language: "large egg" ×2 is "huevos grandes". */
export function portionText(
  label: string,
  count: number,
  lang = Language.current,
): string {
  const words = portionWordsFor(lang);
  return (words && translated(label, count, words)) ?? pluralize(label, count);
}

/** A stored serving label ("2 large eggs (100 g)") in the app's language; anything else as stored. */
export function servingLabelText(label: string, lang = Language.current) {
  const words = portionWordsFor(lang);
  const m = words ? PortionPatterns.STORED.exec(label) : null;
  if (!words || !m) return label;
  const count = Number(m[1]);
  const [head, ...notes] = m[2].split(', ');
  const text =
    translated(m[2], count, words) ??
    translated([singular(head), ...notes].join(', '), count, words);
  return text
    ? `${formatDecimal(m[1])} ${text} (${formatDecimal(m[3])} g)`
    : label;
}
