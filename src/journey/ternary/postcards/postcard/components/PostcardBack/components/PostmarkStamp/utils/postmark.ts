import { Lang, Language } from '@shared/i18n/i18n';

export class Postmark {
  static readonly LINE_CHARS = 11;
  static readonly MAX_LINES = 3;
  /** The article a stop's name may open with, which a postmark leaves off. */
  static readonly ARTICLE: Record<Lang, RegExp> = {
    [Lang.En]: /^the\s+/i,
    [Lang.Es]: /^(el|la|los|las)\s+/i,
    [Lang.Pt]: /^(o|a|os|as)\s+/i,
  };
}

function wrap(words: string[], width: number): string[] {
  const lines: string[] = [];
  for (const word of words) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length <= width) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/**
 * Capitals, no leading article, at most three short lines. Long words and names
 * get longer lines, so no word is lost.
 */
export function postmarkLines(name: string): string[] {
  const words = name
    .replace(Postmark.ARTICLE[Language.current], '')
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
  let width = Postmark.LINE_CHARS;
  let lines = wrap(words, width);
  while (lines.length > Postmark.MAX_LINES) lines = wrap(words, ++width);
  return lines;
}
