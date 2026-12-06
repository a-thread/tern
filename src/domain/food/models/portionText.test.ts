import { Lang, Language } from '@shared/i18n/i18n';
import { portionText, servingLabelText } from './portionText';

describe('portionText', () => {
  it('keeps English as stored, pluralized', () => {
    expect(portionText('large egg', 1, Lang.En)).toBe('large egg');
    expect(portionText('large egg', 2, Lang.En)).toBe('large eggs');
    expect(portionText('cup, chopped', 2, Lang.En)).toBe('cups, chopped');
  });

  it('says a size after the noun, agreeing with it', () => {
    expect(portionText('large egg', 1, Lang.Es)).toBe('huevo grande');
    expect(portionText('large egg', 2, Lang.Es)).toBe('huevos grandes');
    expect(portionText('medium banana', 1, Lang.Es)).toBe('plátano mediano');
    expect(portionText('medium slice', 3, Lang.Pt)).toBe('fatias médias');
  });

  it('translates what follows a comma', () => {
    expect(portionText('cup, cooked', 1, Lang.Es)).toBe('taza, cocido');
    expect(portionText('cup, chopped', 2, Lang.Pt)).toBe('xícaras, picado');
  });

  it('counts the Brazilian way: 1,5 xícara, 2 xícaras', () => {
    expect(portionText('cup', 1.5, Lang.Pt)).toBe('xícara');
    expect(portionText('cup', 2, Lang.Pt)).toBe('xícaras');
    expect(portionText('cup', 1.5, Lang.Es)).toBe('tazas');
  });

  it('leaves a label it doesn’t know in English', () => {
    expect(portionText('snapple bottle', 1, Lang.Es)).toBe('snapple bottle');
    expect(portionText('cup, frobbed', 1, Lang.Es)).toBe('cup, frobbed');
  });
});

describe('servingLabelText', () => {
  afterEach(() => Language.change(Lang.En));

  it('translates a stored label without changing what is stored', async () => {
    await Language.change(Lang.Es);
    expect(servingLabelText('2 large eggs (100 g)')).toBe(
      '2 huevos grandes (100 g)',
    );
    await Language.change(Lang.Pt);
    expect(servingLabelText('1.5 cup (237 g)')).toBe('1,5 xícara (237 g)');
  });

  it('leaves English, and labels it can’t read, as they are', () => {
    expect(servingLabelText('2 large eggs (100 g)', Lang.En)).toBe(
      '2 large eggs (100 g)',
    );
    expect(servingLabelText('150 g', Lang.Es)).toBe('150 g');
    expect(servingLabelText('1 snapple bottle (500 g)', Lang.Es)).toBe(
      '1 snapple bottle (500 g)',
    );
  });
});
