import type {
  CommonFood,
  CommonFoodName,
  CommonFoodNames,
} from '@/domain/common-foods/models/commonFoods';
import { agree } from './agreement';
import type { Dictionary, FoodLang, Name } from './dictionary';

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
