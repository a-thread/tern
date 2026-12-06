/**
 * Writes the common foods' Spanish and Portuguese names, by id, from
 * scripts/commonFoods/translations.txt:
 *
 *   npx tsx scripts/translateCommonFoods.ts
 *
 * Run it after rebuilding the list; it lists names and details the dictionary lacks, which stay
 * in English until added.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { CommonFood } from '@/domain/common-foods/models/commonFoods';
import { commonFoodsSeed } from '@/domain/common-foods/commonFoods.seed';
import { FoodLang, parseDictionary } from './commonFoods/dictionary';
import { translateFoods } from './commonFoods/translate';

const root = join(__dirname, '..');
const dict = parseDictionary(
  readFileSync(join(__dirname, 'commonFoods/translations.txt'), 'utf8'),
);
const list = JSON.parse(
  readFileSync(join(root, 'src/domain/common-foods/commonFoods.json'), 'utf8'),
) as CommonFood[];
const foods = [...list, ...commonFoodsSeed];

for (const lang of Object.values(FoodLang)) {
  const { names, missing } = translateFoods(foods, lang, dict);
  const out = join(root, `src/shared/i18n/${lang}/commonFoodNames.json`);
  // One food per line, so a change to the dictionary reads as a short diff.
  const lines = Object.entries(names).map(
    ([id, n]) => `  ${JSON.stringify(id)}: ${JSON.stringify(n)}`,
  );
  writeFileSync(out, `{\n${lines.join(',\n')}\n}\n`);
  console.log(
    `${lang}: ${Object.keys(names).length} of ${foods.length} foods → ${out}`,
  );
  if (missing.length) console.log(`  missing:\n    ${missing.join('\n    ')}`);
}
