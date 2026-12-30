import { useEffect, useMemo, useRef, useState } from 'react';

import { FoodFilter } from '../models/foodFilter';
import { useDayKey } from '@shared/hooks/useDayKey';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { isUsdaEnabled } from '@/domain/food/sources/usda';
import { useCommonFoods } from '@/domain/common-foods/CommonFoodsContext';
import {
  aliasesOf,
  CommonSearch,
  searchCommonFoods,
} from '@/domain/common-foods/models/commonFoods';
import { ownBrandWords, respell } from '@/domain/food/models/spelling';
import {
  FoodRanking,
  matchesQuery,
  rankFoods,
  stableMerge,
  type RankedFood,
} from '@/domain/food/models/foodRanking';
import { filterFoods } from '../../models/recentFoods';
import { filterRecentMeals } from '../../models/recentMeals';
import { filterMeals } from '@/domain/saved-meals/models/savedMeals';
import { asExamples, isFreeMiss } from '../models/packagedMatches';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { useLoggedFoods } from '../../hooks/useLoggedFoods';
import { useListSizes } from '../../hooks/useFoodSizes';
import {
  SearchPhase,
  FoodSearch,
  offOwnLanguageSource,
  offSource,
  useFoodSearch,
  usdaSource,
  type SearchState,
} from './useFoodSearch';
import { useMorePackaged } from './useMorePackaged';
import { FoodSource } from '@/domain/food/models/foodSource';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { t } from '@shared/i18n/i18n';

export class LookupRules {
  /** Live USDA is a fallback: only when the phone has fewer matches than this. */
  static readonly USDA_BELOW = 3;

  /**
   * Matches that settle a search. A guessed spelling may be a brand, so then only your own
   * foods that match as typed count.
   */
  static certain(
    respelt: string | null,
    query: string,
    mine: SearchResult[],
    common: SearchResult[],
  ): number {
    return respelt
      ? mine.filter((r) => matchesQuery(r, query)).length
      : mine.length + common.length;
  }
}

/** What a source has to show for `query`: its answer, or its last answer narrowed to the new words. */
function rowsFor(
  state: SearchState,
  query: string,
  respelt: string | null,
): SearchResult[] {
  if (state.status === SearchPhase.Idle) return [];
  if (state.query === query) return state.results;
  return state.results.filter((r) => matchesQuery(r, query, respelt));
}

/**
 * Local results first. With Tern Plus, then OFF and USDA (when local is thin), folded in
 * below the rows already on screen.
 */
export function useFoodLookup({
  query,
  filter,
  pickMode,
  meal,
}: {
  query: string;
  filter: FoodFilter;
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
  const yourBrands = useMemo(() => ownBrandWords(logged.mine), [logged.mine]);
  const respelt = useMemo(
    () => (searching ? respell(trimmed, index.vocabulary, yourBrands) : null),
    [index, yourBrands, trimmed, searching],
  );
  const mine = useMemo(
    () =>
      searching
        ? logged.mine.filter((r) => matchesQuery(r, trimmed, respelt))
        : [],
    [logged.mine, trimmed, searching, respelt],
  );
  const allCommon = useMemo(
    () =>
      searching ? searchCommonFoods(index, respelt ?? trimmed, Infinity) : [],
    [index, trimmed, searching, respelt],
  );
  // How many screens of results "Show more" has opened for this query.
  const [opened, setOpened] = useState({ query: '', screens: 1 });
  const screens = opened.query === trimmed ? opened.screens : 1;
  // Forgotten on leaving, so coming back to a query starts at one screen.
  useEffect(() => setOpened({ query: '', screens: 1 }), [trimmed]);
  const common = useMemo(
    () => (screens > 1 ? allCommon : allCommon.slice(0, CommonSearch.FIRST)),
    [allCommon, screens],
  );
  const local = LookupRules.certain(respelt, trimmed, mine, common);

  // Over the network, after a pause in typing. Barcodes are looked up apart, and are free.
  const { unlocked: online, locked } = useSubscription();
  const all = filter === FoodFilter.All;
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
  const missed = isFreeMiss({
    locked,
    searching: all && searching,
    onPhone: local + yourMeals.length,
  });
  const withPlus = useFoodSearch(query, missed, offSource);
  const more = useMorePackaged(trimmed, packaged.state);
  const sources = [
    ...(usdaOn ? [{ label: 'USDA', ...everyday }] : []),
    ...(online
      ? [{ label: t('food.useFoodLookup.packagedFoods'), ...packaged }]
      : []),
  ];
  const pending = sources.some((x) => x.state.status === SearchPhase.Loading);
  const failed = sources.filter((x) => x.state.status === SearchPhase.Error);
  const retryFailed = () => {
    failed.forEach((x) => x.retry());
    if (more.failed) more.load();
  };

  const ranked = useMemo(
    () =>
      searching
        ? rankFoods(
            trimmed,
            [
              { from: FoodSource.Mine, foods: mine },
              {
                from: FoodSource.Common,
                foods: common,
                aliases: aliasesOf(index),
              },
              {
                from: FoodSource.Usda,
                foods: usdaOn ? rowsFor(everyday.state, trimmed, respelt) : [],
              },
              {
                from: FoodSource.Off,
                foods: [
                  ...rowsFor(packaged.state, trimmed, respelt),
                  ...more.results,
                ],
              },
            ],
            respelt,
          )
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
      more.results,
      respelt,
    ],
  );

  // What's on screen for this query, so a late source goes below it.
  const shown = useRef<{ query: string; foods: RankedFood[] }>({
    query: '',
    foods: [],
  });
  const foods = useMemo(() => {
    if (shown.current.query !== trimmed)
      return ranked.slice(0, FoodRanking.LIMIT);
    // Your own foods are all on the phone, so one that's gone was removed from your log.
    const still = shown.current.foods.filter(
      (f) => f.from !== FoodSource.Mine || mine.some((m) => m.id === f.id),
    );
    return stableMerge(still, ranked, screens * FoodRanking.LIMIT);
  }, [ranked, mine, trimmed, screens]);
  useEffect(() => {
    shown.current = { query: trimmed, foods };
  }, [foods, trimmed]);
  // Found already, but not on screen yet.
  const hidden =
    allCommon.length > common.length ||
    stableMerge(foods, ranked, Infinity).length > foods.length;
  const showMore = () => {
    setOpened({ query: trimmed, screens: screens + 1 });
    // Only once everything found is on screen: Open Food Facts asks for gentle use.
    if (!hidden) more.load();
  };
  // Sizes for the top foods that came without ("1 packet" rather than "100 g").
  const sized = useListSizes(foods);

  // "No matches" only once every source has answered this query, not while one is still waiting to ask.
  const settled = sources.every(
    (x) =>
      x.state.status === SearchPhase.Error ||
      (x.state.status === SearchPhase.Done && x.state.query === trimmed),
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
    // Not while a first answer is due: rows revealed now would push it further down.
    canShowMore:
      settled && foods.length > 0 && (hidden || (more.hasNext && !more.failed)),
    showMore,
    loadingMore: more.loading,
    pending: pending || more.loading,
    failedLabels: [
      ...failed.map((x) => x.label),
      ...(more.failed ? [t('food.useFoodLookup.packagedFoods')] : []),
    ],
    failedAll: failed.length > 0 && failed.length === sources.length,
    lockedMatches:
      missed &&
      withPlus.state.status === SearchPhase.Done &&
      withPlus.state.query === trimmed
        ? asExamples(trimmed, withPlus.state.results)
        : [],
    retryFailed,
    nothingFound,
  };
}

export type FoodLookup = ReturnType<typeof useFoodLookup>;
