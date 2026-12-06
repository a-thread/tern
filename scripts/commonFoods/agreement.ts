import { FoodLang } from './dictionary';

const plural: Record<FoodLang, (w: string) => string> = {
  [FoodLang.Es]: (w) => {
    if (/[aeiouáéó]$/.test(w)) return `${w}s`;
    if (w.endsWith('z')) return `${w.slice(0, -1)}ces`;
    // común → comunes: the accent falls away with the extra syllable.
    const bare = w.replace(
      /([áéíóú])([ns])$/,
      (_, v: string, c: string) => `${v.normalize('NFD')[0]}${c}`,
    );
    return `${bare}es`;
  },
  [FoodLang.Pt]: (w) => {
    if (w.endsWith('ão')) return `${w.slice(0, -2)}ões`;
    if (/[aeiou]l$/.test(w))
      return w.endsWith('il') ? `${w.slice(0, -1)}s` : `${w.slice(0, -1)}is`;
    if (w.endsWith('m')) return `${w.slice(0, -1)}ns`;
    if (/[rzs]$/.test(w)) return `${w}es`;
    return `${w}s`;
  },
};

/** An adjective made to agree: "crudo" for "Huevos" is "crudos", for "Manzana" "cruda". */
export function agree(
  word: string,
  lang: FoodLang,
  feminine: boolean,
  many: boolean,
): string {
  const forms = word.split('/');
  if (forms.length === 4) return forms[(many ? 2 : 0) + (feminine ? 1 : 0)];
  const one = feminine && word.endsWith('o') ? `${word.slice(0, -1)}a` : word;
  return many ? plural[lang](one) : one;
}
