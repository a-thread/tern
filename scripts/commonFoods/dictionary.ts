/** The languages translations.txt has, in its column order after English. */
export enum FoodLang {
  Es = 'es',
  Pt = 'pt',
}
const COLUMNS = [FoodLang.Es, FoodLang.Pt];

/** A translated name, with what details need to agree with it. */
export type Name = {
  name: string;
  aliases: string[];
  feminine: boolean;
  plural: boolean;
};
export type Dictionary = {
  names: Map<string, Record<FoodLang, Name>>;
  details: Map<string, Record<FoodLang, string>>;
};

enum Section {
  Names = '[names]',
  Details = '[details]',
}

/** A name cell: `Fresas {fp} | frutillas` is feminine plural, with an alias. */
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
