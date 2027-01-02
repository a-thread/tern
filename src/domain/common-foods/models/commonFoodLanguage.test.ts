import { commonFoodNamesFor } from '@shared/i18n/content';
import { Lang, Language } from '@shared/i18n/i18n';
import { commonFoodsSeed } from '../commonFoods.seed';
import {
  buildCommonIndex,
  inLanguage,
  searchCommonFoods,
  type CommonFood,
} from './commonFoods';

const list = require('../commonFoods.json') as CommonFood[];

const search = (lang: Lang, foods: CommonFood[], q: string) =>
  searchCommonFoods(
    buildCommonIndex(inLanguage(foods, commonFoodNamesFor(lang))),
    q,
  ).map((r) => r.name);

describe('common foods in Spanish', () => {
  beforeAll(() => Language.change(Lang.Es));
  afterAll(() => Language.change(Lang.En));
  const names = (q: string) => search(Lang.Es, commonFoodsSeed, q);

  it('finds foods by their Spanish name, with or without accents', () => {
    expect(names('huevo')[0]).toBe('Huevo');
    expect(names('huevos')[0]).toBe('Huevo');
    expect(names('plátano')[0]).toBe('Plátano');
    expect(names('platano')[0]).toBe('Plátano');
  });

  it('finds foods by other names people use', () => {
    expect(names('banana')[0]).toBe('Plátano');
    expect(names('palta')[0]).toBe('Aguacate');
  });

  it('still finds foods by their English name', () => {
    expect(names('egg')[0]).toBe('Huevo');
  });

  it('reads the full list', () => {
    expect(search(Lang.Es, list, 'pina')[0]).toBe('Piña');
    expect(search(Lang.Es, list, 'jugo de naranja')[0]).toBe('Jugo de naranja');
  });
});

describe('common foods in Portuguese', () => {
  beforeAll(() => Language.change(Lang.Pt));
  afterAll(() => Language.change(Lang.En));
  const names = (q: string) => search(Lang.Pt, commonFoodsSeed, q);

  it('finds foods by their Portuguese name', () => {
    expect(names('ovo')[0]).toBe('Ovo');
    expect(names('ovos')[0]).toBe('Ovo');
    expect(names('banana')[0]).toBe('Banana');
    expect(names('pao')[0]).toBe('Pão');
  });

  it('agrees the detail with the name', () => {
    const [apple] = inLanguage(
      commonFoodsSeed,
      commonFoodNamesFor(Lang.Pt),
    ).filter((f) => f.id === 'apple');
    expect(apple).toMatchObject({ name: 'Maçã', detail: 'crua, com pele' });
  });
});

describe('inLanguage', () => {
  it('leaves English and foods without a translation as they are', () => {
    expect(inLanguage(commonFoodsSeed, null)).toBe(commonFoodsSeed);
    const [egg] = commonFoodsSeed;
    expect(inLanguage([egg], {})).toEqual([egg]);
  });

  it('keeps the English name and aliases searchable', () => {
    const [egg] = commonFoodsSeed;
    expect(
      inLanguage([egg], { [egg.id]: { name: 'Huevo', detail: 'crudo' } }),
    ).toEqual([
      {
        ...egg,
        name: 'Huevo',
        english: 'Egg',
        englishDetail: 'raw',
        detail: 'crudo',
        aliases: ['Egg', 'eggs'],
      },
    ]);
  });
});
