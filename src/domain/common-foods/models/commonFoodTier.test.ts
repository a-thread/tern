import { suggestTier } from './commonFoodTier';

describe('suggestTier', () => {
  it('suggests whole for plain fruit, meat, eggs and grains', () => {
    expect(
      suggestTier('Apples', 'raw, with skin', 'Fruits and Fruit Juices'),
    ).toBe(1);
    expect(
      suggestTier('Chicken breast', 'meat only, roasted', 'Poultry Products'),
    ).toBe(1);
    expect(suggestTier('Egg', 'whole, raw')).toBe(1);
    expect(
      suggestTier('Rice', 'white, cooked', 'Cereal Grains and Pasta'),
    ).toBe(1);
    expect(suggestTier('Egg noodles', 'cooked')).toBe(1);
  });

  it('suggests culinary ingredient for oils, butter, sugar and honey', () => {
    expect(suggestTier('Olive oil')).toBe(2);
    expect(suggestTier('Butter', 'salted', 'Dairy and Egg Products')).toBe(2);
    expect(suggestTier('Honey')).toBe(2);
  });

  it('suggests processed for bread, cheese and canned foods', () => {
    expect(suggestTier('Bread', 'whole wheat', 'Baked Products')).toBe(3);
    expect(suggestTier('Cheddar cheese')).toBe(3);
    expect(
      suggestTier(
        'Black beans',
        'canned, drained',
        'Legume and Legume Products',
      ),
    ).toBe(3);
  });

  it('does not call a made-up form of a plain food whole', () => {
    expect(suggestTier('Potato', 'french fries')).toBeNull();
    expect(suggestTier('Potato', 'hash brown')).toBeNull();
    expect(suggestTier('Potato tots')).toBeNull();
    expect(suggestTier('Coffee creamer')).toBeNull();
  });

  it('does not call a prepared dish whole because it names a meat', () => {
    expect(suggestTier('Chicken tenders or strips')).toBeNull();
    expect(suggestTier('Chicken curry with rice')).toBeNull();
    expect(suggestTier('Sweet and sour pork')).toBeNull();
    expect(suggestTier('Chicken or turkey parmigiana')).toBeNull();
    expect(suggestTier('Milk shake with malt')).toBeNull();
  });

  it('leaves anything doubtful unset, and never suggests ultra-processed', () => {
    expect(
      suggestTier('Chicken breast', 'breaded, fried', 'Poultry Products'),
    ).toBeNull();
    expect(suggestTier('Cookies', 'chocolate chip')).toBeNull();
    expect(suggestTier('Pizza', 'cheese')).toBeNull();
    expect(suggestTier('Chicken', 'NFS')).toBeNull();
  });
});
