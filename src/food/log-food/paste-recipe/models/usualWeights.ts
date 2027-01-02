import { ListFood } from './listFood';

export class UsualWeights {
  // Canned beans are about two fifths liquid by weight.
  static readonly DRAINED_SHARE = 0.6;

  // Grams in a cup, and in one of a food, where the list has neither.
  static readonly CUP_GRAMS: Record<string, number> = {
    // USDA 170026: half a cup diced is 75 g.
    Potatoes: 150,
    Onions: 160,
    Shallots: 160,
    Carrots: 128,
    'Dill weed': 9,
    Oats: 80,
    'Apple cider': 248,
    Semolina: 167,
    Tomatoes: 180,
    'Ground flaxseed': 112,
    Vodka: 222,
    Tequila: 224,
    Rum: 224,
    Whiskey: 224,
    Brandy: 224,
    // USDA 173944, sliced.
    [ListFood.Banana]: 150,
    [ListFood.Bananas]: 150,
  };

  // A cup weighs differently when the line names the kind.
  static readonly KIND_CUP_GRAMS: {
    foods: string[];
    said: RegExp;
    grams: number;
  }[] = [
    // Mashed packs down; the table above has banana sliced.
    {
      foods: [ListFood.Banana, ListFood.Bananas],
      said: /\bmashed\b/i,
      grams: 225,
    },
    // USDA 170427 and 169295.
    {
      foods: [ListFood.Peppers],
      said: /\b(bell pepper|capsicum)/i,
      grams: 149,
    },
    { foods: [ListFood.Squash], said: /\bbutternut/i, grams: 140 },
    // USDA 169714 and 168933.
    { foods: [ListFood.Flour], said: /\brice flour\b/i, grams: 158 },
    { foods: [ListFood.Flour], said: /\bsemolina flour\b/i, grams: 167 },
  ];

  static readonly SHARE_OF_CUP = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48 };

  // For ginger, an inch of the root.
  static readonly PIECE_GRAMS: Record<string, number> = {
    'Bay leaf': 0.2,
    Rosemary: 1,
    Thyme: 0.5,
    Spearmint: 0.5,
    Shallots: 30,
    // Roma: USDA 170457, one Italian tomato.
    Tomato: 62,
    'Ginger root': 6,
    // The juice of one fruit.
    'Lemon juice': 48,
    'Lime juice': 44,
    'Orange juice': 86,
  };

  // The weights a can is sold in: "15 oz black beans, drained" needn't say can.
  static readonly CAN_OUNCES = [14, 15, 15.5, 16, 28, 29, 30];

  static readonly PINCH_TSP = 1 / 16;
}
