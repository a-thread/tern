import { useEffect, useMemo, useRef } from 'react';

import { useDayKey } from '@shared/hooks/useDayKey';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { isUsdaEnabled } from '@/domain/food/sources/usda';
import { useCommonFoods } from '@/domain/common-foods/CommonFoodsContext';
import {
  aliasesOf,
  searchCommonFoods,
} from '@/domain/common-foods/models/commonFoods';
import {
  matchesQuery,
  rankFoods,
  stableMerge,
  type RankedFood,
} from '@/domain/food/models/foodRanking';
import { filterFoods } from '../../models/recentFoods';
import { filterRecentMeals } from '../../models/recentMeals';
import { filterMeals } from '@/domain/saved-meals/models/savedMeals';
import { normalizeText } from '@/domain/food/models/foodQuery';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { useLoggedFoods } from '../../hooks/useLoggedFoods';
import { useListSizes } from '../../hooks/useFoodSizes';
import {
  FoodSearch,
  offOwnLanguageSource,
  offSource,
  useFoodSearch,
  usdaSource,
  type SearchState,
} from './useFoodSearch';
import { FoodSource } from '@/domain/food/models/foodSource';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { t } from '@shared/i18n/i18n';

export const FOOD_FILTERS = ['All', 'Meals', 'Recent'] as const;
export type FoodFilter = (typeof FOOD_FILTERS)[number];

/** When the network is asked, on top of what the phone already knows. */
export class LookupRules {
  /** Live USDA is a fallback: only when the phone has fewer matches than this. */
  static readonly USDA_BELOW = 3;
}

/** What a source has to show for `query`: its answer, or its last answer narrowed to the new words. */
function rowsFor(state: SearchState, query: string): SearchResult[] {
  if (state.status === 'idle') return [];
  if (state.query === query) return state.results;
  return state.results.filter((r) => matchesQuery(r, query));
}

/**
 * Ranked as Plus would list them, so the count holds up. One named only for what was typed
 * (a store, a brand) shows nothing of what's there, so it isn't put first.
 */
function asExamples(query: string, results: SearchResult[]): RankedFood[] {
  const typed = normalizeText(query);
  const vague = (r: SearchResult) => Number(normalizeText(r.name) === typed);
  return rankFoods(query, [{ from: FoodSource.Off, foods: results }]).sort(
    (a, b) => vague(a) - vague(b),
  );
}

/**
 * Local results first. With Tern Plus, then OFF and USDA (when local is thin), folded in
 * without reordering.
 */
export function useFoodLookup({
  query,
  filter,
  pickMode,
  meal,
}: {
  query: string;
  filter: FoodFilter;
  /** Choosing a food for a saved meal being built, not logging to today. */
  pickMode: boolean;
  /** The meal being added to; it is not offered back as a past meal. */
  meal: string;
}) {
  const today = useDayKey();
  const trimmed = query.trim();
  const searching = trimmed.length >= FoodSearch.MIN_CHARS;

  const logged = useLoggedFoods();
  const { meals: savedMeals } = useSavedMeals();
  const { index } = useCommonFoods();
  const yourMeals = useMemo(
    () => (pickMode ? [] : filterMeals(savedMeals, query)),
    [savedMeals, query, pickMode],
  );
  // The meal you're adding to isn't offered back to you — it's the list you're already looking at.
  const pastMeals = useMemo(
    () =>
      pickMode
        ? []
        : filterRecentMeals(
            logged.meals.filter((m) => !(m.day === today && m.meal === meal)),
            query,
          ),
    [logged.meals, query, pickMode, today, meal],
  );
  const recent = useMemo(
    () => filterFoods(logged.recent, query),
    [logged.recent, query],
  );

  // On the phone, so on every keystroke.
  const mine = useMemo(
    () =>
      searching ? logged.mine.filter((r) => matchesQuery(r, trimmed)) : [],
    [logged.mine, trimmed, searching],
  );
  const common = useMemo(
    () => (searching ? searchCommonFoods(index, trimmed) : []),
    [index, trimmed, searching],
  );
  const local = mine.length + common.length;

  // Over the network, after a pause in typing. Barcodes are looked up apart, and are free.
  const { unlocked: online, locked } = useSubscription();
  const all = filter === 'All';
  const usdaOn =
    online && isUsdaEnabled() && all && local < LookupRules.USDA_BELOW;
  const everyday = useFoodSearch(query, usdaOn, usdaSource);
  // When the phone already has matches, a foreign-language retry isn't worth a second request.
  const packaged = useFoodSearch(
    query,
    online && all,
    local ? offOwnLanguageSource : offSource,
  );
  // Without Plus, a miss is checked quietly, so Plus is offered only when it has something.
  // Open Food Facts only: USDA's request limit is shared by everyone.
  const missed = locked && all && searching && !local && !yourMeals.length;
  const withPlus = useFoodSearch(query, missed, offOwnLanguageSource);
  const sources = [
    ...(usdaOn ? [{ label: 'USDA', ...everyday }] : []),
    ...(online
      ? [{ label: t('food.useFoodLookup.packagedFoods'), ...packaged }]
      : []),
  ];
  const pending = sources.some((x) => x.state.status === 'loading');
  const failed = sources.filter((x) => x.state.status === 'error');
  const retryFailed = () => failed.forEach((x) => x.retry());

  const ranked = useMemo(
    () =>
      searching
        ? rankFoods(trimmed, [
            { from: FoodSource.Mine, foods: mine },
            {
              from: FoodSource.Common,
              foods: common,
              aliases: aliasesOf(index),
            },
            {
              from: FoodSource.Usda,
              foods: usdaOn ? rowsFor(everyday.state, trimmed) : [],
            },
            { from: FoodSource.Off, foods: rowsFor(packaged.state, trimmed) },
          ])
        : [],
    [
      searching,
      trimmed,
      mine,
      common,
      index,
      usdaOn,
      everyday.state,
      packaged.state,
    ],
  );

  // What's on screen for this query, so a late source slots in without shuffling it.
  const shown = useRef<{ query: string; ids: string[] }>({
    query: '',
    ids: [],
  });
  const foods: RankedFood[] = useMemo(
    () =>
      shown.current.query === trimmed
        ? stableMerge(shown.current.ids, ranked)
        : ranked,
    [ranked, trimmed],
  );
  useEffect(() => {
    shown.current = { query: trimmed, ids: foods.map((f) => f.id) };
  }, [foods, trimmed]);
  // Sizes for the top foods that came without ("1 packet" rather than "100 g").
  const sized = useListSizes(foods);

  // "No matches" only once every source has answered this query, not while one is still waiting to ask.
  const settled = sources.every(
    (x) =>
      x.state.status === 'error' ||
      (x.state.status === 'done' && x.state.query === trimmed),
  );
  const nothingFound =
    searching &&
    settled &&
    !failed.length &&
    !yourMeals.length &&
    !foods.length;

  return {
    trimmed,
    searching,
    yourMeals,
    pastMeals,
    recent,
    foods: sized,
    pending,
    failedLabels: failed.map((x) => x.label),
    failedAll: failed.length > 0 && failed.length === sources.length,
    lockedMatches:
      missed &&
      withPlus.state.status === 'done' &&
      withPlus.state.query === trimmed
        ? asExamples(trimmed, withPlus.state.results)
        : [],
    retryFailed,
    nothingFound,
  };
}

export type FoodLookup = ReturnType<typeof useFoodLookup>;
