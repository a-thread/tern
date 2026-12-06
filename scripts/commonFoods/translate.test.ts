import { FoodLang, parseDictionary } from './dictionary';
import { translateFoods } from './translate';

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
