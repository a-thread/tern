import { Lang, Language } from './i18n';
import { parseTyped } from './typedNumber';

describe('parseTyped', () => {
  afterEach(() => Language.change(Lang.En));

  it('reads a thousands mark as one', () => {
    expect(parseTyped('1,200')).toBe(1200);
    expect(parseTyped('1,200.5')).toBe(1200.5);
  });

  it('reads any other comma as a decimal mark', () => {
    expect(parseTyped('62,5')).toBe(62.5);
    expect(parseTyped('1,25')).toBe(1.25);
    expect(parseTyped('0,125')).toBe(0.125);
  });

  it('follows the language’s marks', async () => {
    await Language.change(Lang.Pt);
    expect(parseTyped('1.200')).toBe(1200);
    expect(parseTyped('1.200,5')).toBe(1200.5);
    expect(parseTyped('1,200')).toBe(1.2);
    expect(parseTyped('62.5')).toBe(62.5);
  });

  it('gives NaN for no number', () => {
    expect(parseTyped('')).toBeNaN();
    expect(parseTyped(',')).toBeNaN();
  });
});
