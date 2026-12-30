/**
 * The measuring stick for search ranking: see docs/search-scorecard.md. It judges what a Tern Plus
 * user ends up seeing: the phone's rows first, then the recorded database answers folded in. A case
 * without `off` or `usda` judges the phone's rows alone, so the screen may show packaged rows too.
 */
import {
  aliasesOf,
  buildCommonIndex,
  inLanguage,
  searchCommonFoods,
  type CommonFood,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import { normalizeText } from '@/domain/food/models/foodQuery';
import {
  FoodRanking,
  matchesQuery,
  rankFoods,
  stableMerge,
} from '@/domain/food/models/foodRanking';
import { FoodSource } from '@/domain/food/models/foodSource';
import { searchProducts } from '@/domain/food/sources/openFoodFacts';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { searchUsdaWith } from '@/domain/food/sources/usda';
import { ownWords, respell } from '@/domain/food/models/spelling';
import { commonFoodNamesFor } from '@shared/i18n/content';
import { Lang, Language } from '@shared/i18n/i18n';
import { LookupRules } from '../hooks/useFoodLookup';
import { englishCases } from './englishCases';
import { portugueseCases } from './portugueseCases';
import { Category, type SearchCase } from './searchCase';
import { spanishCases } from './spanishCases';

const list = require('@/domain/common-foods/commonFoods.json') as CommonFood[];
const offAnswers: Record<
  string,
  unknown[]
> = require('./openFoodFacts.fixture.json');
const usdaAnswers: Record<string, unknown[]> = require('./usda.fixture.json');

const CASES: Record<Lang, SearchCase[]> = {
  [Lang.En]: englishCases,
  [Lang.Es]: spanishCases,
  [Lang.Pt]: portugueseCases,
};

const logged = (name: string, brand?: string): SearchResult => ({
  id: `logged-${name}`,
  name,
  brand,
  servingLabel: '100 g',
  calories: 100,
  protein: 5,
  carbs: 10,
  fat: 3,
  tier: null,
});
const history = [
  logged('Oat milk', 'Oatly'),
  logged('Overnight oats'),
  logged('Chicken burrito bowl'),
];

type Outcome = {
  case: SearchCase;
  lang: Lang;
  passed: boolean;
  shown: string[];
  moved: boolean;
  /** Where the first expected row sits on the first screen, from 1. */
  at?: number;
};
const outcomes: Outcome[] = [];

function answer(json: unknown, asked: (url: string, body?: string) => void) {
  global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    asked(url, init?.body as string | undefined);
    return { ok: true, status: 200, json: async () => json };
  }) as unknown as typeof fetch;
}

/** A recorded answer only stands for the request it was recorded from. */
function checkRequest(c: SearchCase, sent: string, fixture: string) {
  const same =
    c.category === Category.HalfTyped
      ? fixture.startsWith(sent)
      : fixture === sent;
  if (!same)
    throw new Error(
      `"${c.q}" asked for "${sent}", but "${fixture}" was recorded`,
    );
}

function recorded(answers: Record<string, unknown[]>, key: string) {
  if (!answers[key]) throw new Error(`No recorded answer for "${key}"`);
  return answers[key];
}

async function offRows(c: SearchCase, key: string) {
  const sent: string[] = [];
  answer({ hits: recorded(offAnswers, key) }, (url) =>
    sent.push(new URL(url).searchParams.get('q') ?? ''),
  );
  const { results } = await searchProducts(c.q);
  const [lang, ...fixture] = key.split(':');
  checkRequest(c, sent[0].replace(` lang:${lang}`, ''), fixture.join(':'));
  return results;
}

async function usdaRows(c: SearchCase, key: string) {
  let sent = '';
  answer({ foods: recorded(usdaAnswers, key) }, (_, body) => {
    sent = JSON.parse(body ?? '{}').query;
  });
  const results = await searchUsdaWith(c.q, { key: 'fixture' });
  checkRequest(c, sent, key);
  return results;
}

async function run(c: SearchCase, index: CommonFoodIndex) {
  const respelt = respell(c.q, index.vocabulary, ownWords(history));
  const mine = history.filter((r) => matchesQuery(r, c.q, respelt));
  const common = searchCommonFoods(index, respelt ?? c.q);
  const phoneGroups = [
    { from: FoodSource.Mine, foods: mine },
    { from: FoodSource.Common, foods: common, aliases: aliasesOf(index) },
  ];
  // The first screen only: "Show more" never moves it.
  const firstScreen = (groups: Parameters<typeof rankFoods>[1]) =>
    rankFoods(c.q, groups, respelt).slice(0, FoodRanking.LIMIT);
  const phone = firstScreen(phoneGroups);
  const usda =
    c.usda &&
    LookupRules.certain(respelt, mine.length + common.length) <
      LookupRules.USDA_BELOW
      ? await usdaRows(c, c.usda)
      : [];
  const off = c.off ? await offRows(c, c.off) : [];
  const all = firstScreen([
    ...phoneGroups,
    { from: FoodSource.Usda, foods: usda },
    { from: FoodSource.Off, foods: off },
  ]);
  const rows = stableMerge(
    phone.map((r) => r.id),
    all,
  );
  const top = (list: typeof rows) =>
    list
      .slice(0, 5)
      .map((r) => r.id)
      .join();
  return { rows, moved: phone.length > 0 && top(phone) !== top(rows) };
}

function matches(row: SearchResult, label: string) {
  // Whole words, so "Kinder" isn't "Kind".
  if (label.startsWith('@'))
    return ` ${normalizeText(`${row.name} ${row.brand ?? ''}`)} `.includes(
      ` ${normalizeText(label.slice(1))} `,
    );
  if (label.startsWith('^')) {
    const name = row.name.toLowerCase();
    const wanted = label.slice(1).toLowerCase();
    return name === wanted || name.startsWith(`${wanted},`);
  }
  const [name, detail] = label.split(' · ');
  return (
    normalizeText(row.name) === normalizeText(name) &&
    (!detail || normalizeText(row.detail ?? '') === normalizeText(detail))
  );
}

const isExpected = (c: SearchCase) => (r: SearchResult) =>
  c.expect.some((label) => matches(r, label));

function judge(c: SearchCase, rows: SearchResult[]) {
  const ok = isExpected(c);
  const found = rows.slice(0, c.within ?? 1).some(ok);
  const all =
    !c.every || (rows.length >= c.every && rows.slice(0, c.every).every(ok));
  const names = rows
    .slice(0, c.distinct ?? 0)
    .map((r) => normalizeText(r.name));
  return found && all && new Set(names).size === names.length;
}

const describeRow = (r: SearchResult) =>
  [r.name, r.detail, r.brand && `(${r.brand})`].filter(Boolean).join(' · ');

function table() {
  const langs = Object.values(Lang);
  const cell = (rows: Outcome[]) =>
    rows.length ? `${rows.filter((o) => o.passed).length}/${rows.length}` : '-';
  const line = (name: string, rows: Outcome[]) =>
    name.padEnd(12) +
    langs
      .map((l) => cell(rows.filter((o) => o.lang === l)).padStart(9))
      .join('') +
    cell(rows).padStart(9);
  return [
    ''.padEnd(12) + [...langs, 'all'].map((h) => h.padStart(9)).join(''),
    ...Object.values(Category).map((category) =>
      line(
        category,
        outcomes.filter((o) => o.case.category === category),
      ),
    ),
    line('total', outcomes),
  ].join('\n');
}

const realFetch = global.fetch;

afterAll(async () => {
  global.fetch = realFetch;
  await Language.change(Lang.En);
  const late = outcomes.filter((o) => o.case.off || o.case.usda);
  process.stdout.write(
    [
      '\nSearch scorecard',
      table(),
      `Late rows changed the top 5 in ${late.filter((o) => o.moved).length} of ${late.length} database searches.`,
      '\nKnown misses (query: why · what shows first)',
      ...outcomes
        .filter((o) => !o.passed)
        .map(
          (o) =>
            `${o.lang} ${o.case.category} "${o.case.q}": ${o.case.miss ?? 'NEW FAILURE'} · ${o.shown[0] ?? 'nothing'}`,
        ),
      '',
    ].join('\n'),
  );
});

const title = (c: SearchCase) =>
  `${c.category}: "${c.q}"${c.miss ? ` (known miss: ${c.miss})` : ''}`;

describe.each(Object.values(Lang))('search scorecard, %s', (lang) => {
  const results = new Map<SearchCase, Outcome>();
  const pool: SearchResult[] = [];

  // Every case is run up front, so a broken one fails the suite even when it's a known miss.
  beforeAll(async () => {
    await Language.change(lang);
    const index = buildCommonIndex(inLanguage(list, commonFoodNamesFor(lang)));
    pool.push(...index.entries.map((e) => e.result), ...history);
    for (const c of CASES[lang]) {
      const { rows, moved } = await run(c, index);
      pool.push(...rows);
      const outcome = {
        case: c,
        lang,
        passed: judge(c, rows),
        shown: rows.slice(0, 5).map(describeRow),
        moved,
        at: rows.findIndex(isExpected(c)) + 1 || undefined,
      };
      results.set(c, outcome);
      outcomes.push(outcome);
    }
  });

  it('expects only foods that exist, unless marked absent', () => {
    const unknown = CASES[lang].filter(
      (c) =>
        !c.absent && !pool.some((r) => c.expect.some((l) => matches(r, l))),
    );
    expect(unknown.map((c) => c.q)).toEqual([]);
  });

  // A known miss that starts passing fails here: delete its `miss` to hold the gain.
  for (const c of CASES[lang]) {
    (c.miss ? it.failing : it)(title(c), () => {
      const { passed, shown } = results.get(c)!;
      expect({ passed, shown }).toMatchObject({ passed: true });
    });
    const { at } = c;
    if (at)
      it(`${c.category}: "${c.q}" still shows what's wanted by row ${at}`, () => {
        expect(results.get(c)!.at ?? Infinity).toBeLessThanOrEqual(at);
      });
  }
});

it('has about a hundred queries, none listed twice', () => {
  const keys = Object.entries(CASES).flatMap(([lang, cases]) =>
    cases.map((c) => `${lang} ${c.category} ${c.q}`),
  );
  expect(keys.length).toBeGreaterThanOrEqual(100);
  expect(new Set(keys).size).toBe(keys.length);
});
