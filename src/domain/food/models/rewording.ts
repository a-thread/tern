import { normalizeText } from './foodQuery';
import { Lang, Language } from '@shared/i18n/i18n';

type Rule = [RegExp, string];

/** Other ways to word a query, for when nothing on the phone matches it. Written normalized. */
class Rewording {
  /** Each language's rules, applied together: an amount typed first, then words the list lacks. */
  static readonly RULES: Record<Lang, readonly Rule[]> = {
    [Lang.En]: [
      [/^(a )?(cup|glass|slice|bowl|piece|plate|can|bottle)s? of /, ''],
      [/\bfill?ets?\b/, ''],
      [/\bblack coffee\b/, 'coffee'],
      // "2% milk" once the sign is dropped.
      [/\b2 (percent )?milk\b/, 'reduced fat milk'],
      [/\bomlette/, 'omelet'],
    ],
    [Lang.Es]: [
      [/^(una? )?(vaso|taza|rebanada|plato|trozo|porcione?|lata)s? de /, ''],
      [/ en agua\b/, ''],
      [/\bvino tinto\b/, 'vino rojo'],
      [/\bhuevos? duros?\b/, 'huevo cocido'],
      [/\byogurth\b/, 'yogurt'],
    ],
    [Lang.Pt]: [
      [/^(uma? )?(copo|xicara|fatia|prato|pedaco|porcao|porcoe|lata)s? de /, ''],
      [/\bvinho tinto\b/, 'vinho vermelho'],
    ],
  };
  /** Letters that spell the same sound, so each is tried for the other. */
  static readonly SWAPS: Partial<Record<Lang, readonly Rule[]>> = {
    [Lang.Pt]: [
      [/ch/g, 'x'],
      [/x/g, 'ch'],
    ],
  };
  /** Less than this left over would match nearly anything. */
  static readonly MIN_LETTERS = 2;
}

const apply = (text: string, [from, to]: Rule) =>
  text.replace(from, to).replace(/\s+/g, ' ').trim();

/**
 * A wording of `query` that `finds` something when `query` itself doesn't, or null when it
 * does or no other wording helps.
 */
export function reword(
  query: string,
  finds: (query: string) => boolean,
  lang = Language.current,
): string | null {
  if (finds(query)) return null;
  const text = normalizeText(query);
  const candidates = [
    Rewording.RULES[lang].reduce(apply, text),
    ...(Rewording.SWAPS[lang] ?? []).map((swap) => apply(text, swap)),
  ];
  return (
    candidates.find(
      (c) => c !== text && c.length >= Rewording.MIN_LETTERS && finds(c),
    ) ?? null
  );
}
