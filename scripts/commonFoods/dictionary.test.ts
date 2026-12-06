import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FoodLang, parseDictionary } from './dictionary';

describe('parseDictionary', () => {
  it('reads names with their flags and aliases, and details', () => {
    const dict = parseDictionary(`
# a comment
[names]
Strawberries ; Fresas {fp} | frutillas, fresones ; Morangos {p}
[details]
raw ; crudo~ ; cru/crua/crus/cruas
`);
    expect(dict.names.get('Strawberries')?.[FoodLang.Es]).toEqual({
      name: 'Fresas',
      aliases: ['frutillas', 'fresones'],
      feminine: true,
      plural: true,
    });
    expect(dict.names.get('Strawberries')?.[FoodLang.Pt]).toEqual({
      name: 'Morangos',
      aliases: [],
      feminine: false,
      plural: true,
    });
    expect(dict.details.get('raw')).toEqual({
      [FoodLang.Es]: 'crudo~',
      [FoodLang.Pt]: 'cru/crua/crus/cruas',
    });
  });

  it('refuses a line without every language', () => {
    expect(() => parseDictionary('[names]\nEgg ; Huevo')).toThrow(
      'can\'t read "Egg ; Huevo"',
    );
    expect(() => parseDictionary('Egg ; Huevo ; Ovo')).toThrow();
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
