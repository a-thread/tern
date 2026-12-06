import { Lang } from '@shared/i18n/i18n';
import { accentMap, accentsFor, restoreAccents } from './foodAccents';

describe('restoreAccents', () => {
  const map = accentMap(['Piña', 'Plátano', 'Jamón serrano', 'Papa', 'papá']);

  it('puts back accents a person left out', () => {
    expect(restoreAccents('pina', map)).toBe('piña');
    expect(restoreAccents('Platano frito', map)).toBe('plátano frito');
    expect(restoreAccents('jamon', map)).toBe('jamón');
  });

  it('restores a plural that only adds an s', () => {
    expect(restoreAccents('pinas', map)).toBe('piñas');
    expect(restoreAccents('platanos', map)).toBe('plátanos');
  });

  it('leaves words that are already words, or already accented, alone', () => {
    expect(restoreAccents('papa', map)).toBe('papa');
    expect(restoreAccents('piña', map)).toBe('piña');
    expect(restoreAccents('cheerios', map)).toBe('cheerios');
  });
});

describe('accentsFor', () => {
  it('knows the common foods’ words in Spanish', () => {
    const es = accentsFor(Lang.Es);
    expect(restoreAccents('jugo de pina', es)).toBe('jugo de piña');
    expect(restoreAccents('atun', es)).toBe('atún');
    expect(restoreAccents('cafe organico', es)).toBe('café orgánico');
  });

  it('knows the common foods’ words in Portuguese', () => {
    const pt = accentsFor(Lang.Pt);
    expect(restoreAccents('pao', pt)).toBe('pão');
    expect(restoreAccents('feijao', pt)).toBe('feijão');
    expect(restoreAccents('acucar', pt)).toBe('açúcar');
  });

  it('has nothing for English', () => {
    expect(accentsFor(Lang.En).size).toBe(0);
  });
});
