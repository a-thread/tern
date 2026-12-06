import { Lang } from '@shared/i18n/i18n';
import { allWordsPrefix, keyWords, wordsOf } from './foodQuery';
import { portugueseStem, spanishStem } from './searchLanguage';

describe('spanishStem', () => {
  it.each([
    ['huevos', 'huevo'],
    ['limones', 'limon'],
    ['panes', 'pan'],
    ['frijoles', 'frijol'],
    ['nueces', 'nuez'],
    ['tomates', 'tomate'],
    ['postres', 'postre'],
    ['chiles', 'chile'],
  ])('meets "%s" and "%s"', (many, one) => {
    expect(spanishStem(many)).toBe(spanishStem(one));
  });
});

describe('portugueseStem', () => {
  it.each([
    ['ovos', 'ovo'],
    ['paes', 'pao'],
    ['limoes', 'limao'],
    ['pasteis', 'pastel'],
    ['pudins', 'pudim'],
    ['colheres', 'colher'],
    ['nozes', 'noz'],
    ['abacaxis', 'abacaxi'],
  ])('meets "%s" and "%s"', (many, one) => {
    expect(portugueseStem(many)).toBe(portugueseStem(one));
  });
});

describe('words in Spanish and Portuguese', () => {
  it('matches a plural to its singular, accents or not', () => {
    expect(wordsOf('Plátanos', Lang.Es)).toEqual(wordsOf('platano', Lang.Es));
    expect(wordsOf('Limones', Lang.Es)).toEqual(wordsOf('limón', Lang.Es));
    expect(wordsOf('pães', Lang.Pt)).toEqual(wordsOf('Pão', Lang.Pt));
  });

  it('leaves out the language’s filler words', () => {
    expect(keyWords('jugo de naranja', Lang.Es)).toEqual(['jugo', 'naranja']);
    expect(keyWords('arroz con pollo', Lang.Es)).toEqual(['arroz', 'pollo']);
    expect(keyWords('peito de frango', Lang.Pt)).toEqual(['peito', 'frango']);
    expect(keyWords('café com leite', Lang.Pt)).toEqual(['cafe', 'leite']);
    expect(keyWords('de', Lang.Es)).toEqual(['de']);
  });

  it('keeps English as it was', () => {
    expect(wordsOf('Tomatoes', Lang.En)).toEqual(['tomato']);
    expect(keyWords('de', Lang.En)).toEqual(['de']);
    expect(keyWords('mac and cheese', Lang.En)).toEqual(['mac', 'cheese']);
  });

  it('matches a half-typed word', () => {
    const q = keyWords('pech de pol', Lang.Es);
    expect(allWordsPrefix(q, wordsOf('Pechuga de pollo', Lang.Es))).toBe(true);
  });
});
