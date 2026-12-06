import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  agree,
  FoodLang,
  parseDictionary,
  translateFoods,
} from './translate';

const dict = parseDictionary(`
[names]
Egg ; Huevo | blanquillo ; Ovo
Apple ; Manzana {f} ; Maçã {f}
Strawberries ; Fresas {fp} ; Morangos {p}
[details]
raw ; crudo~ ; cru/crua/crus/cruas
sweet ; dulce~ ; doce~
whole wheat ; integral~ ; integral~
`);

const food = (id: string, name: string, detail?: string) => ({
  id,
  name,
  ...(detail ? { detail } : {}),
  kcal: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  rank: 1,
  tier: null,
});

describe('agree', () => {
  it('makes an adjective agree with its name', () => {
    expect(agree('crudo', FoodLang.Es, true, false)).toBe('cruda');
    expect(agree('crudo', FoodLang.Es, true, true)).toBe('crudas');
    expect(agree('común', FoodLang.Es, false, true)).toBe('comunes');
    expect(agree('integral', FoodLang.Pt, false, true)).toBe('integrais');
    expect(agree('cru/crua/crus/cruas', FoodLang.Pt, true, false)).toBe('crua');
  });
});

describe('translateFoods', () => {
  it('names each food by id, its details agreeing with the name', () => {
    const { names, missing } = translateFoods(
      [
        food('a', 'Egg', 'raw'),
        food('b', 'Apple', 'raw'),
        food('c', 'Strawberries', 'sweet, raw'),
      ],
      FoodLang.Es,
      dict,
    );
    expect(names).toEqual({
      a: { name: 'Huevo', detail: 'crudo', aliases: ['blanquillo'] },
      b: { name: 'Manzana', detail: 'cruda' },
      c: { name: 'Fresas', detail: 'dulces, crudas' },
    });
    expect(missing).toEqual([]);
  });

  it('lists what the dictionary lacks', () => {
    const { names, missing } = translateFoods(
      [food('a', 'Kale'), food('b', 'Egg', 'raw, poached')],
      FoodLang.Pt,
      dict,
    );
    expect(names).toEqual({ b: { name: 'Ovo' } });
    expect(missing).toEqual(['detail: poached', 'name: Kale']);
  });
});

describe('translations.txt', () => {
  it('reads, with every line in both languages', () => {
    const text = readFileSync(join(__dirname, 'translations.txt'), 'utf8');
    const full = parseDictionary(text);
    expect(full.names.size).toBeGreaterThan(1000);
    expect(full.details.size).toBeGreaterThan(500);
  });
});
