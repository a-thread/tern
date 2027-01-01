import type { Portion, SearchResult } from '../../food/sources/searchResult';
import type { Tier } from '../../food/models/foodEntry';
import { allWordsPrefix, keyWords, wordsOf } from '../../food/models/foodQuery';
import { scoreResult } from '../../food/models/foodRanking';
import { FoodSource } from '../../food/models/foodSource';
import type { Vocabulary } from '../../food/models/spelling';
import { fiberField } from '../../food/models/servings';

/** Built from USDA data, synced from the backend. Nutrition per 100 g. */
export type CommonFood = {
  id: string;
  name: string;
  detail?: string;
  /** Other words people type for it: "oj", "pb". */
  aliases?: string[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Absent when USDA had no figure. */
  fiber?: number;
  portions?: Portion[];
  /** 1 is the most common. */
  rank: number;
  /** A suggested NOVA tier; the person can change it when logging. */
  tier: Tier | null;
  /** The English name, set when `name` has been translated. */
  english?: string;
  /** The English detail, set along with `english`. */
  englishDetail?: string;
};

export type CommonFoodName = {
  name: string;
  detail?: string;
  /** Other names people search by: "banana" and "guineo" for "Plátano". */
  aliases?: string[];
};

export type CommonFoodNames = Readonly<Record<string, CommonFoodName>>;

/** The foods named in another language; the English name stays searchable as an alias. */
export function inLanguage(
  foods: CommonFood[],
  names: CommonFoodNames | null,
): CommonFood[] {
  if (!names) return foods;
  return foods.map((food) => {
    const n = names[food.id];
    if (!n) return food;
    return {
      ...food,
      name: n.name,
      english: food.name,
      englishDetail: food.detail,
      // A detail the dictionary lacks stays in English, so "raw" and "cooked" still differ.
      ...(n.detail ? { detail: n.detail } : {}),
      aliases: [...(n.aliases ?? []), food.name, ...(food.aliases ?? [])],
    };
  });
}

export function commonFoodToResult(f: CommonFood): SearchResult {
  return {
    id: `common-${f.id}`,
    name: f.name,
    ...(f.detail ? { detail: f.detail } : {}),
    servingLabel: '100 g',
    calories: f.kcal,
    protein: f.protein,
    carbs: f.carbs,
    fat: f.fat,
    ...fiberField(f.fiber),
    tier: f.tier,
    ...(f.portions?.length ? { portions: f.portions } : {}),
    source: FoodSource.Common,
    rank: f.rank,
  };
}

type Entry = { food: CommonFood; result: SearchResult; words: string[] };

/** The list prepared for searching: words worked out once, not on every keystroke. */
export type CommonFoodIndex = {
  entries: Entry[];
  aliases: Map<string, string[]>;
  /** English names of the translated foods. */
  english: Map<string, string>;
  /** English details of the translated foods. */
  englishDetails: Map<string, string>;
  /** For spelling correction. */
  vocabulary: Vocabulary;
};

export function buildCommonIndex(foods: CommonFood[]): CommonFoodIndex {
  const aliases = new Map<string, string[]>();
  const english = new Map<string, string>();
  const englishDetails = new Map<string, string>();
  const entries = foods.map((food) => {
    const result = commonFoodToResult(food);
    if (food.aliases?.length) aliases.set(result.id, food.aliases);
    if (food.english) english.set(result.id, food.english);
    if (food.englishDetail) englishDetails.set(result.id, food.englishDetail);
    return {
      food,
      result,
      words: [
        ...wordsOf(food.name),
        ...wordsOf(food.detail ?? ''),
        ...(food.aliases ?? []).flatMap((a) => wordsOf(a)),
      ],
    };
  });
  const vocabulary = new Map<string, number>();
  for (const { words } of entries)
    for (const w of new Set(words))
      vocabulary.set(w, (vocabulary.get(w) ?? 0) + 1);
  return { entries, aliases, english, englishDetails, vocabulary };
}

export const emptyCommonIndex: CommonFoodIndex = {
  entries: [],
  aliases: new Map(),
  english: new Map(),
  englishDetails: new Map(),
  vocabulary: new Map(),
};

export const aliasesOf = (index: CommonFoodIndex) => (r: SearchResult) =>
  index.aliases.get(r.id) ?? [];

export const englishNameOf = (index: CommonFoodIndex) => (r: SearchResult) =>
  index.english.get(r.id) ?? r.name;

export const englishDetailOf = (index: CommonFoodIndex) => (r: SearchResult) =>
  index.englishDetails.get(r.id) ?? r.detail ?? '';

export class CommonSearch {
  /** Enough for the first screen of results. */
  static readonly FIRST = 25;
}

/** Whether any common food matches `query`, without ranking them. */
export function hasCommonFood(index: CommonFoodIndex, query: string): boolean {
  const q = keyWords(query);
  return q.length > 0 && index.entries.some((e) => allWordsPrefix(q, e.words));
}

/** Common foods whose name, detail or aliases contain every word of the query as a prefix, best first. */
export function searchCommonFoods(
  index: CommonFoodIndex,
  query: string,
  limit: number = CommonSearch.FIRST,
): SearchResult[] {
  const q = keyWords(query);
  if (!q.length) return [];
  return index.entries
    .filter((e) => allWordsPrefix(q, e.words))
    .map((e) => ({
      r: e.result,
      s: scoreResult(query, e.result, FoodSource.Common, e.food.aliases),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.r);
}
