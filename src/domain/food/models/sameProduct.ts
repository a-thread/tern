import type { SearchResult } from '../sources/searchResult';
import { keyWords, normalizeText, wordsOf } from './foodQuery';
import { FoodSource } from './foodSource';

export class SameProduct {
  /** Of a name's branded listings, this many naming the brand make it a brand's name; fewer is junk data. */
  static readonly NAMED_SHARE = 0.25;
  /** Different names shown before one is repeated. */
  static readonly NAMES_FIRST = 3;
  /** Fewer listings than this have no usual figure. */
  static readonly USUAL_NEEDS = 3;
  /** Energy per 100 g this close is label rounding or a recipe by region. */
  static readonly ENERGY_SHARE = 0.1;
  static readonly ENERGY_KCAL = 5;
  /** How far apart the shares of energy from protein, carbs and fat may be. */
  static readonly MAKEUP_GAP = 0.08;
  /** Nearly all from one macro says too little: regular and half-sugar drinks would match. */
  static readonly MAKEUP_ONE_MACRO = 0.9;
}

/** A listing with its name and brand prepared for comparing. */
type Listing<T extends SearchResult> = {
  food: T;
  exact: string;
  /** The name alone, plurals and fillers aside: "Oreos" is "Oreo". */
  name: string;
  brand: string[];
};

function listingOf<T extends SearchResult>(food: T): Listing<T> {
  return {
    food,
    exact: `${normalizeText(food.name)}|${normalizeText(food.brand ?? '')}|${Math.round(food.calories / 10)}`,
    name: keyWords(food.name).join(' '),
    brand: keyWords(food.brand ?? ''),
  };
}

const within = (words: string[], others: string[]) =>
  words.every((w) => others.includes(w));

/** Whether the name says who makes it ("Nutella", "Quaker Oats"), so brand labels don't matter. */
const namesItsBrand = (l: Listing<SearchResult>) =>
  l.brand.length > 0 && within(l.brand, l.name.split(' '));

const sameBrand = (a: string[], b: string[]) =>
  a.length && b.length
    ? a.join('') === b.join('') || within(a, b) || within(b, a)
    : a.length === b.length;

const sameEnergy = (a: number, b: number) =>
  Math.abs(a - b) <=
  Math.max(SameProduct.ENERGY_KCAL, SameProduct.ENERGY_SHARE * Math.max(a, b));

function makeup(f: SearchResult): number[] | null {
  const parts = [f.protein * 4, f.carbs * 4, f.fat * 9];
  const sum = parts[0] + parts[1] + parts[2];
  return sum ? parts.map((p) => p / sum) : null;
}

/** The same mix at another size: a serving's figures entered as if they were per 100 g. */
function sameMakeup(a: SearchResult, b: SearchResult): boolean {
  const x = makeup(a);
  const y = makeup(b);
  return (
    !!x &&
    !!y &&
    Math.max(...x) < SameProduct.MAKEUP_ONE_MACRO &&
    x.every((share, i) => Math.abs(share - y[i]) <= SameProduct.MAKEUP_GAP)
  );
}

// USDA and common foods are told apart by their exact names.
const isListed = (f: SearchResult) =>
  f.source !== FoodSource.Usda && f.source !== FoodSource.Common;

const sameLabel = (
  a: Listing<SearchResult>,
  b: Listing<SearchResult>,
  brandNamed: boolean,
) =>
  !!a.name && a.name === b.name && (brandNamed || sameBrand(a.brand, b.brand));

/** `brandNamed`: whether some listing of this name shows that the name is a brand's own. */
function isSameProduct(
  a: Listing<SearchResult>,
  b: Listing<SearchResult>,
  brandNamed: boolean,
): boolean {
  if (a.exact === b.exact) return true;
  if (!sameLabel(a, b, brandNamed)) return false;
  if (!isListed(a.food) || !isListed(b.food)) return false;
  if (a.food.source !== FoodSource.Off && b.food.source !== FoodSource.Off)
    return false;
  return (
    sameEnergy(a.food.calories, b.food.calories) || sameMakeup(a.food, b.food)
  );
}

function prepare<T extends SearchResult>(list: T[]) {
  const listings = list.map(listingOf);
  const branded = new Map<string, number>();
  const named = new Map<string, number>();
  for (const l of listings) {
    if (l.brand.length) branded.set(l.name, (branded.get(l.name) ?? 0) + 1);
    if (namesItsBrand(l)) named.set(l.name, (named.get(l.name) ?? 0) + 1);
  }
  const brandNamed = new Set(
    [...named]
      .filter(
        ([n, count]) => count >= branded.get(n)! * SameProduct.NAMED_SHARE,
      )
      .map(([n]) => n),
  );
  return { listings, brandNamed };
}

/** The same however it's split: "Salsa barbecue" and "Salsa" · "barbecue". */
const wordingOf = (f: SearchResult) =>
  wordsOf(`${f.name} ${f.detail ?? ''}`).join(' ');

/** Listings of one food, in the order each was first seen. */
export function productsIn<T extends SearchResult>(list: T[]): T[][] {
  const { listings, brandNamed } = prepare(list);
  const out: Listing<T>[][] = [];
  const byName = new Map<string, Listing<T>[][]>();
  // Common foods by their wording, so one filed two ways is found without comparing every pair.
  const byWording = new Map<string, { kcal: number; product: Listing<T>[] }>();
  for (const l of listings) {
    const named = byName.get(l.name) ?? [];
    const wording =
      l.food.source === FoodSource.Common ? wordingOf(l.food) : undefined;
    const twin = wording === undefined ? undefined : byWording.get(wording);
    // Compared with the first only, so figures can't drift; an exact twin of any joins.
    const found =
      named.find(
        (p) =>
          isSameProduct(p[0], l, brandNamed.has(l.name)) ||
          p.some((m) => m.exact === l.exact),
      ) ??
      (twin && sameEnergy(twin.kcal, l.food.calories)
        ? twin.product
        : undefined);
    const product = found ?? [];
    product.push(l);
    if (!found) out.push(product);
    // Under its own name too, so a later exact twin of this copy finds it.
    if (!named.includes(product)) byName.set(l.name, [...named, product]);
    if (wording !== undefined && !twin)
      byWording.set(wording, { kcal: l.food.calories, product });
  }
  return out.map((p) => p.map((l) => l.food));
}

/**
 * For each food, the index of the first with its name and maker: its own, unless it's a packaged
 * food listed again.
 */
export function labelsOf(list: SearchResult[]): number[] {
  const { listings, brandNamed } = prepare(list);
  const firsts = new Map<string, number[]>();
  return listings.map((l, i) => {
    const named = firsts.get(l.name) ?? [];
    const first =
      l.food.source === FoodSource.Off
        ? named.find((at) => sameLabel(listings[at], l, brandNamed.has(l.name)))
        : undefined;
    if (first !== undefined) return first;
    firsts.set(l.name, [...named, i]);
    return i;
  });
}

const hasMacros = (f: SearchResult) => !!makeup(f);

/**
 * The listing to show for one product, from best-ranked first: the first whose energy is the
 * usual one, so a mistyped entry doesn't stand for the rest.
 */
export function typicalListing<T extends SearchResult>(listings: T[]): T {
  if (listings.length < SameProduct.USUAL_NEEDS) return listings[0];
  const complete = listings.filter(hasMacros);
  const from = complete.length ? complete : listings;
  const energies = from.map((f) => f.calories).sort((a, b) => a - b);
  const median = energies[Math.floor(energies.length / 2)];
  return from.find((f) => sameEnergy(f.calories, median)) ?? from[0];
}
