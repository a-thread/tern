import { servingPortion } from '../models/servingText';
import {
  getProductByBarcode,
  getProductPortions,
  isValidBarcode,
  productToResult,
  searchProducts,
  type OffProduct,
} from './openFoodFacts';
import { FoodSource } from '../models/foodSource';
import { Lang, Language } from '@shared/i18n/i18n';
import { BarcodeStatus } from '../models/barcodeStatus';
import { FoodApiErrorKind } from './http';

// Trimmed copies of real Open Food Facts responses.
const rolledOats: OffProduct = {
  code: '8901808003137',
  brands: ['Eco valley'],
  nova_group: 1,
  product_name: 'rolled oats',
  nutriments: {
    carbohydrates_100g: 68.5,
    'energy-kcal_100g': 407,
    fat_100g: 9.5,
    proteins_100g: 11.8,
  },
};

describe('productToResult', () => {
  it('keeps fiber per 100 g when the product lists it', () => {
    const r = productToResult({
      ...rolledOats,
      nutriments: { ...rolledOats.nutriments, fiber_100g: '10.1' },
    });
    expect(r?.fiber).toBe(10.1);
    expect(productToResult(rolledOats)).not.toHaveProperty('fiber');
  });

  it('maps per-100 g nutrition, brand and NOVA group', () => {
    expect(productToResult(rolledOats)).toEqual({
      id: '8901808003137',
      name: 'rolled oats',
      brand: 'Eco valley',
      servingLabel: '100 g',
      calories: 407,
      protein: 11.8,
      carbs: 68.5,
      fat: 9.5,
      tier: 1,
      source: FoodSource.Off,
    });
  });

  it('leaves the tier unknown when there is no NOVA group', () => {
    const noNova: OffProduct = { ...rolledOats };
    delete noNova.nova_group;
    expect(productToResult(noNova)?.tier).toBeNull();
    expect(productToResult({ ...rolledOats, nova_group: 7 })?.tier).toBeNull();
    expect(productToResult({ ...rolledOats, nova_group: '4' })?.tier).toBe(4);
  });

  it('keeps nutrition per 100 g and offers the declared serving as a portion', () => {
    const r = productToResult({
      ...rolledOats,
      serving_size: '40 g',
      serving_quantity: '40',
    });
    expect(r).toMatchObject({
      servingLabel: '100 g',
      calories: 407,
      protein: 11.8,
      carbs: 68.5,
      fat: 9.5,
    });
    expect(r?.portions).toEqual([{ label: 'serving', grams: 40 }]);
  });

  it('reads a product serving as its unit: a bar, a cookie of the declared total, or a household measure', () => {
    expect(servingPortion('1 bar (40 g)', 40)).toEqual({
      label: 'bar',
      grams: 40,
    });
    expect(servingPortion('2 cookies (30 g)', 30)).toEqual({
      label: 'cookie',
      grams: 15,
    });
    expect(servingPortion('2 tbsp (30 g)', 30)).toEqual({
      label: 'tbsp',
      grams: 15,
    });
    // Live labels: a third of a cup is counted in cups, and an ounce is just the serving.
    expect(servingPortion('0.33 cup (28 g)', 28)).toEqual({
      label: 'cup',
      grams: 84.8,
    });
    expect(servingPortion('1 onz (28 g)', 28)).toEqual({
      label: 'serving',
      grams: 28,
    });
    expect(servingPortion('8 fl oz (240 ml)', 244)).toEqual({
      label: 'fl oz',
      grams: 30.5,
    });
    expect(servingPortion('250 ml', 250)).toEqual({
      label: 'serving',
      grams: 250,
    });
    expect(servingPortion(undefined, 30)).toEqual({
      label: 'serving',
      grams: 30,
    });
  });

  it('marks a product sold or served by volume as a drink', () => {
    expect(
      productToResult({ ...rolledOats, serving_size: '250 ml' })?.liquid,
    ).toBe(true);
    expect(productToResult({ ...rolledOats, quantity: '1 l' })?.liquid).toBe(
      true,
    );
    expect(
      productToResult({ ...rolledOats, serving_size: '40 g' })?.liquid,
    ).toBeUndefined();
  });

  it('names an unlabelled serving, and has no portion without one', () => {
    expect(
      productToResult({ ...rolledOats, serving_quantity: 30 })?.portions,
    ).toEqual([{ label: 'serving', grams: 30 }]);
    expect(productToResult(rolledOats)?.portions).toBeUndefined();
  });

  it('ignores an absurd serving weight', () => {
    expect(
      productToResult({ ...rolledOats, serving_quantity: 50000 })?.portions,
    ).toBeUndefined();
    expect(
      productToResult({ ...rolledOats, serving_quantity: 0 })?.portions,
    ).toBeUndefined();
  });

  it('takes the first brand from a string, or from an array', () => {
    expect(
      productToResult({ ...rolledOats, brands: 'Ferrero, Nutella' })?.brand,
    ).toBe('Ferrero');
    expect(
      productToResult({ ...rolledOats, brands: [] })?.brand,
    ).toBeUndefined();
    expect(
      productToResult({ ...rolledOats, brands: '' })?.brand,
    ).toBeUndefined();
  });

  it('reads a brand sent as a tag', () => {
    const brand = (b: string) =>
      productToResult({ ...rolledOats, brands: [b] })?.brand;
    expect(brand('xx:trader-joe-s')).toBe("Trader Joe's");
    expect(brand('xx:General Mills')).toBe('General Mills');
    expect(brand('xx:chobani')).toBe('Chobani');
  });

  it('falls back to kilojoules when kcal is missing', () => {
    const r = productToResult({
      product_name: 'Thing',
      nutriments: { 'energy-kj_100g': 1000 },
    });
    expect(r?.calories).toBe(239);
  });

  it('drops products with no name or no usable calories', () => {
    expect(productToResult({ ...rolledOats, product_name: '  ' })).toBeNull();
    expect(
      productToResult({ product_name: 'Mystery', nutriments: {} }),
    ).toBeNull();
    expect(
      productToResult({
        product_name: 'Bad data',
        nutriments: { 'energy-kcal_100g': 5000 },
      }),
    ).toBeNull();
  });

  it('treats missing macros as zero when calories are present', () => {
    const r = productToResult({
      product_name: 'Sparse',
      nutriments: { 'energy-kcal_100g': 50 },
    });
    expect(r).toMatchObject({ calories: 50, protein: 0, carbs: 0, fat: 0 });
  });
});

describe('isValidBarcode', () => {
  it('accepts 8 to 14 digits only', () => {
    expect(isValidBarcode('3017624010701')).toBe(true);
    expect(isValidBarcode(' 12345678 ')).toBe(true);
    expect(isValidBarcode('1234567')).toBe(false);
    expect(isValidBarcode('123456789012345')).toBe(false);
    expect(isValidBarcode('12345abc90')).toBe(false);
  });
});

describe('searchProducts', () => {
  const hit = (name: string) => ({
    code: name,
    product_name: name,
    nutriments: { 'energy-kcal_100g': 50 },
  });
  const respond = (hits: unknown[]) =>
    ({ ok: true, json: async () => ({ hits }) }) as Response;
  let fetchMock: jest.SpyInstance;

  beforeEach(() => {
    fetchMock = jest.spyOn(global, 'fetch');
  });
  afterEach(() => fetchMock.mockRestore());

  const queryOf = (call: number) =>
    decodeURIComponent(
      new URL(fetchMock.mock.calls[call][0] as string).searchParams.get('q') ??
        '',
    );

  it('asks for English-language products first', async () => {
    fetchMock.mockResolvedValueOnce(respond([hit('Apples')]));
    const { results: r } = await searchProducts('apple');
    expect(r.map((x) => x.name)).toEqual(['Apples']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(queryOf(0)).toBe('apple lang:en');
  });

  it('offers the next page only while there is one, searched the same way', async () => {
    const pageOf = (name: string) =>
      ({
        ok: true,
        json: async () => ({ hits: [hit(name)], page_count: 2 }),
      }) as Response;
    fetchMock
      .mockResolvedValueOnce(respond([]))
      .mockResolvedValueOnce(pageOf('Baguette'))
      .mockResolvedValueOnce(pageOf('Ficelle'));
    const first = await searchProducts('baguette');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const second = await first.more!();
    expect(second.results.map((x) => x.name)).toEqual(['Ficelle']);
    expect(second.more).toBeNull();
    const url = new URL(fetchMock.mock.calls[2][0] as string);
    expect(url.searchParams.get('page')).toBe('2');
    expect(queryOf(2)).toBe('baguette'); // the all-languages search that answered
  });

  it('falls back to every language only when English finds nothing', async () => {
    fetchMock
      .mockResolvedValueOnce(respond([]))
      .mockResolvedValueOnce(respond([hit('Baguette')]));
    const { results: r } = await searchProducts('baguette');
    expect(r.map((x) => x.name)).toEqual(['Baguette']);
    expect(queryOf(0)).toBe('baguette lang:en');
    expect(queryOf(1)).toBe('baguette');
  });

  it('skips the every-language search when asked to', async () => {
    fetchMock.mockResolvedValueOnce(respond([]));
    const { results: r } = await searchProducts('baguette', undefined, {
      fallback: false,
    });
    expect(r).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps typed search syntax from changing the filter', async () => {
    fetchMock.mockResolvedValueOnce(respond([hit('X')]));
    await searchProducts('lang:fr "pomme" (x)');
    expect(queryOf(0)).toBe('lang fr pomme x lang:en');
  });

  it('does not search for text that is only syntax', async () => {
    expect((await searchProducts(' : " ')).results).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  describe('in Spanish', () => {
    beforeAll(() => Language.change(Lang.Es));
    afterAll(() => Language.change(Lang.En));

    it('asks for Spanish products, with the accents put back', async () => {
      fetchMock.mockResolvedValueOnce(respond([hit('Piña en almíbar')]));
      await searchProducts('pina');
      expect(queryOf(0)).toBe('piña lang:es');
      const url = new URL(fetchMock.mock.calls[0][0] as string);
      expect(url.searchParams.get('langs')).toBe('es');
    });
  });

  it('asks for Portuguese products in Portuguese', async () => {
    await Language.change(Lang.Pt);
    try {
      fetchMock.mockResolvedValueOnce(respond([hit('Pão de forma')]));
      await searchProducts('pao de forma');
      expect(queryOf(0)).toBe('pão de forma lang:pt');
    } finally {
      await Language.change(Lang.En);
    }
  });
});

describe('searchProducts duplicates', () => {
  it('shows the same product once even when it has several barcodes', async () => {
    const dup = (code: string) => ({
      code,
      product_name: 'Apples',
      brands: 'Apple Country',
      nutriments: { 'energy-kcal_100g': 52 },
    });
    const spy = jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        hits: [
          dup('1'),
          dup('2'),
          { ...dup('3'), nutriments: { 'energy-kcal_100g': 60 } },
        ],
      }),
    } as Response);
    const { results: r } = await searchProducts('apples');
    spy.mockRestore();
    expect(r.map((x) => x.id)).toEqual(['1', '3']);
  });
});

describe('getProductPortions', () => {
  afterEach(() => jest.restoreAllMocks());

  // Search leaves serving sizes out; the product itself has them (live data, November 2026).
  it('looks the product up by its code and returns its declared serving', async () => {
    const spy = jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 1,
        product: {
          code: '0851087000687',
          product_name: 'Peanut Butter',
          serving_size: '2 tbsp (32 g)',
          serving_quantity: 32,
          nutriments: { 'energy-kcal_100g': 562.5 },
        },
      }),
    } as Response);
    expect(await getProductPortions('0851087000687')).toEqual({
      portions: [{ label: 'tbsp', grams: 16 }],
      liquid: undefined,
    });
    expect((spy.mock.calls[0] as [string])[0]).toContain(
      '/api/v2/product/0851087000687.json',
    );
  });

  it('returns nothing for a code that is not a barcode', async () => {
    const spy = jest.spyOn(global, 'fetch');
    expect(await getProductPortions('Apples-52')).toEqual({});
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('getProductByBarcode', () => {
  afterEach(() => jest.restoreAllMocks());

  // Live data, November 2026: OFF answers 2999999999995 with a 404 and status 0.
  it('treats a 404 as a product that is not in Open Food Facts', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ status: 0 }),
    } as Response);
    expect(await getProductByBarcode('2999999999995')).toEqual({
      status: BarcodeStatus.NotFound,
    });
  });

  it('still fails on other server errors', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({}),
    } as Response);
    await expect(getProductByBarcode('2999999999995')).rejects.toMatchObject({
      kind: FoodApiErrorKind.Http,
      status: 503,
    });
  });
});
