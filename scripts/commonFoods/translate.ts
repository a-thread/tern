import type {
  CommonFood,
  CommonFoodName,
  CommonFoodNames,
} from '@/domain/common-foods/models/commonFoods';

/** The languages translations.txt has, in its column order after English. */
export enum FoodLang {
  Es = 'es',
  Pt = 'pt',
}
const COLUMNS = [FoodLang.Es, FoodLang.Pt];

/** A translated name, with what details need to agree with it. */
type Name = {
  name: string;
  aliases: string[];
  feminine: boolean;
  plural: boolean;
};
export type Dictionary = {
  names: Map<string, Record<FoodLang, Name>>;
  details: Map<string, Record<FoodLang, string>>;
};

function parseName(cell: string): Name {
  const [head, aliases = ''] = cell.split('|').map((s) => s.trim());
  const flags = /\{([fp]+)\}$/.exec(head)?.[1] ?? '';
  return {
    name: head.replace(/\s*\{[fp]+\}$/, ''),
    aliases: aliases
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean),
    feminine: flags.includes('f'),
    plural: flags.includes('p'),
  };
}

enum Section {
  Names = '[names]',
  Details = '[details]',
}

/** Reads translations.txt: `[names]` and `[details]` sections of `English ; Spanish ; Portuguese` lines. */
export function parseDictionary(text: string): Dictionary {
  const dict: Dictionary = { names: new Map(), details: new Map() };
  let section: Section | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line === Section.Names || line === Section.Details) {
      section = line;
      continue;
    }
    const cells = line.split(' ; ').map((c) => c.trim());
    if (!section || cells.length !== COLUMNS.length + 1)
      throw new Error(`translations.txt: can't read "${line}"`);
    const [english, ...rest] = cells;
    if (section === Section.Names)
      dict.names.set(
        english,
        Object.fromEntries(
          COLUMNS.map((l, i) => [l, parseName(rest[i])]),
        ) as Record<FoodLang, Name>,
      );
    else
      dict.details.set(
        english,
        Object.fromEntries(COLUMNS.map((l, i) => [l, rest[i]])) as Record<
          FoodLang,
          string
        >,
      );
  }
  return dict;
}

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

/** A detail ("raw, sliced") in the language, agreeing with its name; null when a part is missing. */
export function translateDetail(
  detail: string,
  lang: FoodLang,
  name: Name,
  dict: Dictionary,
): string | null {
  const parts = detail.split(', ').map((part) => {
    const text = dict.details.get(part)?.[lang];
    return text === undefined
      ? null
      : text.replace(
          /(\S+)~|\S+\/\S+\/\S+\/\S+/g,
          (word: string, stem: string | undefined) =>
            agree(stem ?? word, lang, name.feminine, name.plural),
        );
  });
  return parts.every((p) => p !== null) ? parts.join(', ') : null;
}

/** Each food's name in the language by id, and what the dictionary lacks. */
export function translateFoods(
  foods: CommonFood[],
  lang: FoodLang,
  dict: Dictionary,
): { names: CommonFoodNames; missing: string[] } {
  const names: Record<string, CommonFoodName> = {};
  const missing = new Set<string>();
  for (const food of foods) {
    const name = dict.names.get(food.name)?.[lang];
    if (!name) {
      missing.add(`name: ${food.name}`);
      continue;
    }
    const detail = food.detail
      ? translateDetail(food.detail, lang, name, dict)
      : undefined;
    if (detail === null)
      for (const part of food.detail!.split(', '))
        if (!dict.details.has(part)) missing.add(`detail: ${part}`);
    const entry: CommonFoodName = { name: name.name };
    if (detail) entry.detail = detail;
    if (name.aliases.length) entry.aliases = name.aliases;
    names[food.id] = entry;
  }
  return { names, missing: [...missing].sort() };
}
