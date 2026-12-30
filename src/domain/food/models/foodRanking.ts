import type { SearchResult } from '../sources/searchResult';
import {
  allWordsPrefix,
  keyWords,
  normalizeText,
  withoutFillers,
  wordsOf,
} from './foodQuery';
import { FoodSource } from './foodSource';
import { isTypedUnit } from './measure';
import { SearchLanguage } from './searchLanguage';
import { Language, type Lang } from '@shared/i18n/i18n';

export type RankedFood = SearchResult & { from: FoodSource; score: number };

export class FoodRanking {
  static readonly EXACT = 1000;
  /** "Scrambled eggs" for "Egg" · "scrambled": near exact, so packaged namesakes don't bury it. */
  static readonly NAME_AND_DETAIL = 900;
  static readonly NAME_PREFIX = 800;
  static readonly NAME_WORDS = 600;
  static readonly WITH_DETAIL = 400;
  static readonly WITH_BRAND = 300;
  /** Taken off a row that matches only the corrected spelling, so what was typed comes first. */
  static readonly RESPELT_PENALTY = 250;
  static readonly SOURCE_BONUS: Record<FoodSource, number> = {
    [FoodSource.Mine]: 150,
    [FoodSource.Common]: 40,
    [FoodSource.Usda]: 0,
    [FoodSource.Off]: 0,
  };
  /** A dish the query only appears in ("Beans and white rice" for "white rice") sinks by this much. */
  static readonly DISH_PENALTY = 120;
  /** Rows near the top don't move for a late result unless it beats them by this much. */
  static readonly PIN_MARGIN = 300;
  static readonly PINNED_ROWS = 5;
  /** Rows shown at first, and added by each "Show more". */
  static readonly LIMIT = 30;
}

const dishWords = new Map<Lang, ReadonlySet<string>>();
function dishWordsIn(lang: Lang): ReadonlySet<string> {
  let set = dishWords.get(lang);
  if (!set) {
    set = new Set(
      SearchLanguage.DISH_WORDS[lang].flatMap((w) => wordsOf(w, lang)),
    );
    dishWords.set(lang, set);
  }
  return set;
}

/** As typed, for "starts with": singular words would make "eggs" start "Eggplant". */
const phraseOf = (text: string) =>
  withoutFillers(normalizeText(text).split(' ')).join(' ');

/** "Mac & Cheese" and "mac and cheese", or "Egg" and "eggs", are the same name. */
const sameName = (a: string, b: string) =>
  keyWords(a).join(' ') === keyWords(b).join(' ');

/**
 * Every word of the query, as typed or `respelt`, starts a word of the food's name, detail,
 * brand or aliases.
 */
export function matchesQuery(
  r: SearchResult,
  query: string,
  respelt: string | null = null,
): boolean {
  const q = keyWords(query);
  if (!q.length) return true;
  const words = [
    ...wordsOf(r.name),
    ...wordsOf(r.detail ?? ''),
    ...wordsOf(r.brand ?? ''),
  ];
  return (
    allWordsPrefix(q, words) ||
    (!!respelt && allWordsPrefix(keyWords(respelt), words))
  );
}

/** Name match first, then shorter names, commonness and history; incomplete packaged rows sink. */
export function scoreResult(
  query: string,
  r: SearchResult,
  from: FoodSource,
  aliases: string[] = [],
): number {
  const q = keyWords(query);
  if (!q.length) return 0;
  const lang = Language.current;
  const typed = wordsOf(query.replace(/&/g, ` ${SearchLanguage.AND[lang]} `));
  const nameWords = wordsOf(r.name);
  const detailWords = wordsOf(r.detail ?? '');
  const brandWords = wordsOf(r.brand ?? '');
  const aliasWords = aliases.flatMap((a) => wordsOf(a));

  let score: number;
  if ([r.name, ...aliases].some((n) => sameName(n, query)))
    score = FoodRanking.EXACT;
  else if (
    // The detail has to add a word: "Chocolate milk" isn't "milk chocolate".
    q.some((w) => !nameWords.includes(w)) &&
    // Whole words, so "chicken br" isn't "Chicken" · "broth" before "Chicken breast".
    keyWords(r.name).every((n) => q.includes(n)) &&
    q.every((w) => nameWords.includes(w) || detailWords.includes(w))
  )
    // "Milk chocolate" is more likely the bar than "Milk" · "chocolate".
    score = q.join(' ').startsWith(keyWords(r.name).join(' '))
      ? FoodRanking.NAME_PREFIX
      : FoodRanking.NAME_AND_DETAIL;
  else if (phraseOf(r.name).startsWith(phraseOf(query)))
    score = FoodRanking.NAME_PREFIX;
  else if (allWordsPrefix(q, nameWords))
    score = FoodRanking.NAME_WORDS + (nameWords[0]?.startsWith(q[0]) ? 50 : 0);
  else if (allWordsPrefix(q, [...nameWords, ...detailWords, ...aliasWords]))
    score = FoodRanking.WITH_DETAIL;
  else if (
    allWordsPrefix(q, [
      ...nameWords,
      ...detailWords,
      ...brandWords,
      ...aliasWords,
    ])
  )
    score = FoodRanking.WITH_BRAND;
  else {
    const all = [...nameWords, ...detailWords, ...brandWords];
    score =
      (q.filter((w) => all.some((x) => x.startsWith(w))).length / q.length) *
      200;
  }

  score -= Math.min(nameWords.length, 8) * 10;
  // Someone typing "white rice" wants the rice, not a dish made with it.
  const dish = dishWordsIn(lang);
  if (nameWords.some((w) => dish.has(w) && !typed.includes(w)))
    score -= FoodRanking.DISH_PENALTY;
  score += FoodRanking.SOURCE_BONUS[from];
  if (r.rank !== undefined) score += Math.max(0, 100 - r.rank / 30);
  if (r.tier !== null) score += 10;
  if (from === FoodSource.Off) {
    // A half-typed brand counts unless it's in the name: "eggs" doesn't name Eggland's Best.
    const last = q[q.length - 1];
    const typingBrand =
      brandWords.some((b) => b.startsWith(last)) &&
      !nameWords.some((n) => n.startsWith(last));
    if (typingBrand || q.some((w) => brandWords.includes(w))) score += 80;
    if (r.calories > 0 && r.protein === 0 && r.carbs === 0 && r.fat === 0)
      score -= 150;
    if (!r.brand) score -= 40;
  }
  return score;
}

const isDatabase = (f: SearchResult) =>
  f.source === FoodSource.Usda || f.source === FoodSource.Off;

/** The same food from several places (or listed twice) shows once; the first, best-scored copy wins. */
export function dedupeFoods<T extends SearchResult>(list: T[]): T[] {
  const kept = new Map<string, number>();
  const out: T[] = [];
  for (const r of list) {
    const key = `${normalizeText(r.name)}|${normalizeText(r.brand ?? '')}|${Math.round(r.calories / 10)}`;
    const at = kept.get(key);
    if (at === undefined) {
      kept.set(key, out.length);
      out.push(r);
      continue;
    }
    // Your own copy wins, but borrows the database copy's id to fetch sizes it lacks.
    const winner = out[at];
    if (
      !isDatabase(winner) &&
      !hasSizes(winner) &&
      !winner.sizesFrom &&
      isDatabase(r)
    )
      out[at] = { ...winner, sizesFrom: { id: r.id, source: r.source } };
  }
  return out;
}

/** Whether a food has a size of its own (a packet, a cup), not just weights and volumes. */
export const hasSizes = (r: Pick<SearchResult, 'portions'>) =>
  !!r.portions?.some((p) => !isTypedUnit(p.label));

export function rankFoods(
  query: string,
  groups: {
    from: FoodSource;
    foods: SearchResult[];
    aliases?: (r: SearchResult) => string[];
  }[],
  respelt: string | null = null,
): RankedFood[] {
  const all = groups.flatMap(({ from, foods, aliases }) =>
    foods.map((r) => {
      const names = aliases?.(r);
      let score = scoreResult(query, r, from, names);
      // Your own food spelled your way goes above any guess, wherever in it the words are.
      if (respelt && from === FoodSource.Mine && matchesQuery(r, query))
        score += FoodRanking.RESPELT_PENALTY;
      else if (respelt)
        score = Math.max(
          score,
          scoreResult(respelt, r, from, names) - FoodRanking.RESPELT_PENALTY,
        );
      return { ...r, from, score };
    }),
  );
  all.sort((a, b) => b.score - a.score);
  return dedupeFoods(all);
}

/** For "Show more": rows on screen stay exactly where they are, and the rest go below. */
export function appendFoods(
  shown: RankedFood[],
  ranked: RankedFood[],
  limit: number,
): RankedFood[] {
  const ids = new Set(shown.map((r) => r.id));
  return dedupeFoods([...shown, ...ranked.filter((r) => !ids.has(r.id))]).slice(
    0,
    limit,
  );
}

/** Shown rows keep their order; a new row passes a top row only by `PIN_MARGIN`. */
export function stableMerge(
  shownIds: string[],
  ranked: RankedFood[],
): RankedFood[] {
  const byId = new Map(ranked.map((r) => [r.id, r]));
  const kept = shownIds
    .map((id) => byId.get(id))
    .filter((r): r is RankedFood => !!r);
  const keptIds = new Set(kept.map((r) => r.id));
  const out = [...kept];
  for (const r of ranked) {
    if (keptIds.has(r.id)) continue;
    let at = out.length;
    for (let i = 0; i < out.length; i++) {
      const margin =
        i < FoodRanking.PINNED_ROWS && keptIds.has(out[i].id)
          ? FoodRanking.PIN_MARGIN
          : 0;
      if (r.score > out[i].score + margin) {
        at = i;
        break;
      }
    }
    out.splice(at, 0, r);
  }
  return out.slice(0, FoodRanking.LIMIT);
}
