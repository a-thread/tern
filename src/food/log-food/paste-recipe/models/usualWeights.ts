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
    Banana: 150,
    Bananas: 150,
  };

  // USDA: rice flour 169714, semolina 168933.
  static readonly FLOUR_CUP_GRAMS: Record<string, number> = {
    rice: 158,
    semolina: 167,
  };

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
