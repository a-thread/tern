/**
 * Builds the common-foods list from USDA FoodData Central bulk downloads.
 * How to run it: docs/food-search.md, "Common foods".
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import {
  bulkToCandidate,
  selectCommonFoods,
  type BulkFood,
  type BulkKind,
  type Candidate,
  type Override,
} from './commonFoods/build';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const ARRAY_KEYS: Record<BulkKind, string> = {
  fndds: 'SurveyFoods',
  foundation: 'FoundationFoods',
  sr: 'SRLegacyFoods',
};

function load(kind: BulkKind): Candidate[] {
  const file = arg(kind);
  if (!file) {
    console.warn(`No --${kind} file given; skipping it.`);
    return [];
  }
  const json = JSON.parse(readFileSync(file, 'utf8')) as Record<string, BulkFood[]>;
  const foods = json[ARRAY_KEYS[kind]] ?? [];
  const out = foods.map((f) => bulkToCandidate(f, kind)).filter((c): c is Candidate => !!c);
  console.log(`${kind}: ${out.length} of ${foods.length} foods kept`);
  return out;
}

const overrides = JSON.parse(
  readFileSync(join(__dirname, 'commonFoods', 'overrides.json'), 'utf8'),
) as Override[];
// Foods none of the three data sets has, copied from a label in USDA's Branded Foods.
const branded = (
  JSON.parse(readFileSync(join(__dirname, 'commonFoods', 'branded.json'), 'utf8')) as BulkFood[]
).map((f) => {
  const candidate = bulkToCandidate(f, 'sr');
  if (!candidate) throw new Error(`branded.json: can't use "${f?.description}"`);
  return candidate;
});
const candidates = [...load('fndds'), ...load('foundation'), ...load('sr'), ...branded];
const { foods, unmatched } = selectCommonFoods(candidates, overrides, Number(arg('limit') ?? 3327));

const out = arg('out') ?? 'src/domain/common-foods/commonFoods.json';
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(foods));

const suggested = foods.filter((f) => f.tier !== null).length;
console.log(`Wrote ${foods.length} foods to ${out} (${suggested} with a suggested type).`);
if (unmatched.length) console.warn(`Overrides that matched nothing: ${unmatched.join(', ')}`);
