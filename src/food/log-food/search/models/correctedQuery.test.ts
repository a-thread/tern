import { correctedQuery } from './correctedQuery';
import {
  buildCommonIndex,
  type CommonFood,
} from '@/domain/common-foods/models/commonFoods';
import { Lang, Language } from '@shared/i18n/i18n';

const index = (...names: string[]) =>
  buildCommonIndex(
    names.map(
      (name, i): CommonFood => ({
        id: String(i),
        name,
        kcal: 100,
        protein: 1,
        carbs: 1,
        fat: 1,
        rank: i + 1,
        tier: null,
      }),
    ),
  );

describe('correctedQuery', () => {
  afterAll(() => Language.change(Lang.En));

  // Respelling turns these amount words into foods ("rebanado", "porco") before they're dropped.
  it.each([
    [Lang.Es, 'una rebanada de pan', 'pan'],
    [Lang.Es, 'porciones de pizza', 'pizza'],
    [Lang.Es, 'una taza de té', 'te'],
    [Lang.Pt, 'uma porção de batata', 'batata'],
    [Lang.Pt, 'porções de arroz', 'arroz'],
  ])('%s: reads "%s" as "%s"', async (lang, typed, meant) => {
    await Language.change(lang);
    const foods = index(
      'Jamón rebanado',
      'Pan',
      'Pizza',
      'Té',
      'Porco',
      'Batata',
      'Arroz',
    );
    expect(correctedQuery(typed, foods, [])).toBe(meant);
  });

  it('respells the food after an amount', async () => {
    await Language.change(Lang.En);
    expect(correctedQuery('slice of pizzza', index('Pizza'), [])).toBe('pizza');
  });
});
