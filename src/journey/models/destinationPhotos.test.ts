import { Lang, Language } from '@shared/i18n/i18n';
import { licenseName } from './destinationPhotos';

afterEach(() => Language.change(Lang.En));

it('translates "Public domain" and leaves a license code as it is', async () => {
  await Language.change(Lang.Pt);

  expect(licenseName('Public domain')).toBe('Domínio público');
  expect(licenseName('CC BY-SA 4.0')).toBe('CC BY-SA 4.0');
});
