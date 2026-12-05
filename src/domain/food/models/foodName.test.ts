import { brandName, cleanFoodName } from './foodName';

describe('brandName', () => {
  it('reads a tag as the brand, and leaves anything else alone', () => {
    expect(brandName('xx:trader-joe-s')).toBe("Trader Joe's");
    expect(brandName('xx:h-e-b')).toBe('H-E-B');
    expect(brandName('xx:m-m-s')).toBe("M&M's");
    expect(brandName('xx:General Mills')).toBe('General Mills');
    expect(brandName('Eco valley')).toBe('Eco valley');
    expect(brandName('re:fresh')).toBe('re:fresh');
  });
});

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
    expect(cleanFoodName('Almond Milk - Almond Breeze - almond breeze')).toBe(
      'Almond Milk - Almond Breeze',
    );
  });

  it('leaves a plain name, and a name that is only the brand, as it is', () => {
    expect(cleanFoodName('Strawberries, frozen')).toBe('Strawberries, frozen');
    expect(cleanFoodName('Nutella', 'Nutella')).toBe('Nutella');
    expect(cleanFoodName('Low-fat yogurt')).toBe('Low-fat yogurt');
  });
});
