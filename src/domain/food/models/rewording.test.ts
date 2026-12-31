import { reword } from './rewording';
import { Lang } from '@shared/i18n/i18n';

const listed =
  (...foods: string[]) =>
  (query: string) =>
    foods.includes(query);

describe('reword', () => {
  it('leaves a query that finds something', () => {
    expect(
      reword('cup of noodles', listed('cup of noodles', 'noodles'), Lang.En),
    ).toBeNull();
  });

  it.each([
    [Lang.En, 'A slice of pizza', 'pizza'],
    [Lang.En, 'salmon fillet', 'salmon'],
    [Lang.En, '2% milk', 'reduced fat milk'],
    [Lang.Es, 'un vaso de leche', 'leche'],
    [Lang.Es, 'atún en agua', 'atun'],
    [Lang.Pt, 'vinho tinto', 'vinho vermelho'],
    [Lang.Pt, 'abacachi', 'abacaxi'],
    [Lang.Pt, 'xocolate', 'chocolate'],
  ])('%s: reads "%s" as "%s"', (lang, typed, meant) => {
    expect(reword(typed, listed(meant), lang)).toBe(meant);
  });

  it('gives up when the other wording finds nothing either', () => {
    expect(reword('slice of quiche', listed('pizza'), Lang.En)).toBeNull();
  });

  it("doesn't leave too little to search for", () => {
    expect(reword('cup of r', listed('r'), Lang.En)).toBeNull();
  });
});
