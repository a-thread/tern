import { cleanFoodName } from './foodName';

describe('cleanFoodName', () => {
  it('drops a brand repeated in the name', () => {
    expect(
      cleanFoodName(
        'Almond Milk Unsweetened - Almond Breeze - Almond Breeze - Almond Breeze',
        'Almond Breeze',
      ),
    ).toBe('Almond Milk Unsweetened');
  });

  it('keeps one of each part when the brand is not known', () => {
    expect(
      cleanFoodName('Almond Milk - Almond Breeze - almond breeze'),
    ).toBe('Almond Milk - Almond Breeze');
  });

  it('leaves a plain name, and a name that is only the brand, as it is', () => {
    expect(cleanFoodName('Strawberries, frozen')).toBe('Strawberries, frozen');
    expect(cleanFoodName('Nutella', 'Nutella')).toBe('Nutella');
    expect(cleanFoodName('Low-fat yogurt')).toBe('Low-fat yogurt');
  });
});
