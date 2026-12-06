import { agree } from './agreement';
import { FoodLang } from './dictionary';

describe('agree', () => {
  it('makes an adjective agree with its name', () => {
    expect(agree('crudo', FoodLang.Es, true, false)).toBe('cruda');
    expect(agree('crudo', FoodLang.Es, true, true)).toBe('crudas');
    expect(agree('común', FoodLang.Es, false, true)).toBe('comunes');
    expect(agree('integral', FoodLang.Pt, false, true)).toBe('integrais');
    expect(agree('cru/crua/crus/cruas', FoodLang.Pt, true, false)).toBe('crua');
  });
});
