export enum IngredientUnit {
  Cup = 'cup',
  Tbsp = 'tbsp',
  Tsp = 'tsp',
  FlOz = 'fl oz',
  Ml = 'ml',
  Litre = 'l',
  Gram = 'g',
  Kilo = 'kg',
  Ounce = 'oz',
  Pound = 'lb',
  Clove = 'clove',
  Slice = 'slice',
  Stick = 'stick',
  Stalk = 'stalk',
  Can = 'can',
  Block = 'block',
  Pinch = 'pinch',
}

export enum IngredientSize {
  Small = 'small',
  Medium = 'medium',
  Large = 'large',
}

export type IngredientLine = {
  /** As pasted, without its bullet. */
  text: string;
  /** Null when no amount is written ("salt to taste"). A range gives its middle. */
  quantity: number | null;
  unit: IngredientUnit | null;
  size: IngredientSize | null;
  food: string;
};
