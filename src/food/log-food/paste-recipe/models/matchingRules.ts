import { IngredientUnit } from './ingredientLine';
import { ListFood } from './listFood';

export class MatchingRules {
  static readonly COOKED = /\b(cooked|boiled|cocid[oa]s?|cozid[oa]s?)\b/i;

  // "Cooked according to the package" says what to do with the amount.
  static readonly COOKING_STEP =
    /\b(cooked|boiled|cocid[oa]s?|cozid[oa]s?)( and drained)?,? (al dente|according|as (directed|instructed|package|per)|per\b|to (the )?(package|directions|instructions)|según|segundo|conforme|de acuerdo|de acordo)/gi;

  // Weight is bought uncooked, so in "1 lb penne, cooked" the cooking comes after.
  static readonly COOKED_AFTER =
    /,\s*(then |par-?)?(cooked|boiled|cocid[oa]s?|cozid[oa]s?)\b(?! weight).*$/i;

  static readonly CANDIDATES = 25;

  // Not in the list, which would offer another food instead.
  static readonly UNLISTED =
    /^(canned|firm|silken|(dried )?currants|(light|lite) coconut milk|coconut beverage|ham hocks?|port|baby leaf|pork bones|baby buns|cookie butter|fresh bread ?crumbs|fresh tarragon|bone-in beef short ribs|tomate frito|pimentón( dulce| picante)?|chocolate em pó|ice( cubes)?)$/i;

  // The list has these fresh only, at a fraction of the dried weight's calories.
  static readonly UNLISTED_DRIED =
    /\bdried (mango(es)?|blueberr(y|ies)|strawberr(y|ies)|apples?|bananas?|pineapple|peach(es)?|pears?|((porcini|shiitake) )?mushrooms?|apricots?)\b/i;

  // A food that is another dish or a stand-in, unless the line names it.
  static readonly ADDED: [RegExp, RegExp][] = [
    [/\btea\b/i, /\b(tea|té|chá)(?!\p{L})/iu],
    [/\bjuice\b/i, /\b(juiced?|jugo|zumo|suco|sumo)\b/i],
    [/\bdressing\b/i, /\b(dressing|aderezo|molho)\b/i],
    [/\bcake\b/i, /\b(cake|pastel|tarta|torta|bolo)\b/i],
    [/\bcoffee\b/i, /\b(coffee|espresso|café)(?!\p{L})/iu],
    [/\biced\b/i, /\b(iced|helado|gelado)\b/i],
    [/\bshellfish\b/i, /\b(shellfish|mariscos?|frutos do mar)\b/i],
    [/\bimitation\b/i, /\b(imitation|imitación|imitação)(?!\p{L})/iu],
    [/\bstuffed\b/i, /\b(stuffed|rellen[oa]s?|rechead[oa]s?)\b/i],
    [/\bsandwich\b/i, /(sandwich|sándwich|sanduíche|oreo)/i],
    [/\bchocolate milk\b/i, /\b(milk|leche|leite)\b/i],
    [/\bscalloped\b/i, /scalloped/i],
    [/\bmock\b/i, /\bmock\b/i],
    [/\bpickled\b/i, /(pickle|encurtid|curtid|conserva)/i],
    [/\bdulce de leche\b/i, /\b(dulce|doce)\b/i],
    [/\bsalad\b/i, /\b(salad|ensalada|salada)\b/i],
    [/\bturkey\b/i, /\b(turkey|pavo|peru)\b/i],
    [/\bmeatless\b/i, /\b(meatless|vegetal|vegan[oa]?)\b/i],
    // The only banana with a cup of its own.
    [/\bbanana baked\b/i, /\b(baked|al horno|assad[oa]s?)\b/i],
  ];

  // The kind a recipe means where the plain name is something else: the canned milk.
  static readonly PREFERRED: [RegExp, RegExp][] = [
    // Recipes weigh meat raw.
    [
      /\b(chicken breasts?|chicken thighs?|ground turkey|pechuga de pollo|peito de frango|pavo molido|peru mo[ií]do)$/i,
      /\braw\b/,
    ],
    [/\b(cod|tilapia|salmon|halibut|shrimp)( fillets?)?$/i, /\braw\b/],
    [/\b(coconut milk|(leche|leite) de coco)$/i, /^raw$/],
    // Their plain entries are cooked weights.
    [
      /\b(lentils?|lentejas|lentilhas?|quinoa|quinua)$/i,
      /^(raw|dry|uncooked)$/,
    ],
  ];

  // The list counts zucchini by the "squash".
  static readonly COUNTED_AS: Record<string, string> = {
    zucchini: 'squash',
    almond: 'nut',
    date: 'date, pitted',
    butter: 'cracker',
    pastry: 'sheet',
    dough: 'sheet',
    bouillon: 'cube',
    shiitake: 'mushroom',
    bread: 'pita',
    flour: 'tortilla',
    pecan: 'nut',
  };

  static readonly HEADED = /^(cabbage|cauliflower|lettuce|romaine lettuce)$/;

  static readonly SKINLESS = /\bskinless\b/i;

  static readonly SKIN_OFF = /skinless|skin not eaten/i;

  // A can of these is sold by its weight with the liquid.
  static readonly CANNED_PULSES =
    /\b(chickpeas|garbanzos?( beans)?|(black|kidney|pinto|cannellini|white|navy|great northern) beans|black[- ]eyed peas|lentils)\b/i;

  // A flour of something else is not wheat flour.
  static readonly OTHER_FLOUR =
    /\b(almond|oat|coconut|rice|rye|chestnut|buckwheat|semolina) flour\b/i;

  // Portions that are a different cut of the food than a line means unless it says so.
  static readonly OTHER_FORM = /\b(mashed|pureed|ground|crust not eaten)\b/i;

  // Soaking swells these nearly threefold, so a cooked entry can't count them dried.
  static readonly PULSES =
    /\b(chickpeas|garbanzos?|(black|kidney|pinto|cannellini|white) beans|frijoles( negros)?|feij[aã]o( preto)?)\b/i;

  static readonly WEIGHT_UNITS: (IngredientUnit | null)[] = [
    IngredientUnit.Gram,
    IngredientUnit.Kilo,
    IngredientUnit.Ounce,
    IngredientUnit.Pound,
  ];

  static readonly DRIED_PULSES =
    /\b(dried|dry)\b.*\b(beans|chickpeas|garbanzos|lentils)\b/i;

  // "(or 3 cups cooked)" is an aside, not what the amount measures.
  static readonly ASIDE = /\((?!\s*cooked\b)[^()]*\)/gi;

  static readonly UNCOUNTABLE =
    /\b(baby potato|persian cucumber|baby bok choy|plus .*\byolks?\b)/i;

  static readonly FROM_CAN = /\b(cans?|canned|tins?)\b/i;

  static readonly FROM_DRY = /\b(dried|dry|soaked)\b/i;

  // Already the weight without its liquid.
  static readonly WEIGHED_DRAINED =
    /drained weight|(?<![a-z])(k?g|oz|ounces?)\)? drained\b/i;

  // Offal and trimmings, never meant unless the line says so.
  static readonly OFFCUT =
    /\b(separable fat|fat only|skin only|giblets|liver|heart|gizzard|feet)\b/i;

  // Cooked meat, as these are how it is cut up after.
  static readonly CUT_UP_MEAT =
    /\b(shredded|diced|cubed|chopped) (rotisserie )?(chicken|turkey)\b/i;

  static readonly COOKED_PORTION = /\bcooked\b/i;

  // A spoon or pinch of "pepper" is the spice, not the vegetable.
  static readonly SPICE_UNITS: (IngredientUnit | null)[] = [
    IngredientUnit.Tbsp,
    IngredientUnit.Tsp,
    IngredientUnit.Pinch,
  ];

  // What a spoon or pinch of the plain word means: the ground spice.
  static readonly SPOONED_SPICES: {
    food: RegExp;
    unless?: RegExp;
    spice: string;
  }[] = [
    { food: /^pepper$/i, spice: 'black pepper' },
    {
      food: /^ginger$/i,
      unless: /fresh|grated|minced|chopped|root|paste|piece/i,
      spice: 'ground ginger',
    },
  ];

  // A spoon of coriander is the ground seed; anything else is the herb.
  static readonly CORIANDER = /\bcoriander( leaves| sprigs)?$/i;

  static readonly CORIANDER_SPICE = /seed|ground|powder/i;

  static readonly CORIANDER_HERB = /fresh|chopped|leaves|bunch|sprig/i;

  static readonly GRILLED_MEAT =
    /\b(rotisserie|grilled|leftover)\b.*\b(chicken|turkey)\b/i;

  static readonly DRAINED = /\bdrained\b/i;

  static readonly KEPT_LIQUID =
    /undrained|(not|don't|do not) drain|with (the |its )?(liquid|juice)/i;

  static readonly DRY_ENTRY = /\b(raw|dry)\b/i;

  static readonly RAW_ENTRY = /\braw\b/i;

  static readonly CANNED_ENTRY = /\bcanned\b/i;

  // A food that is canned to begin with, as its detail leads.
  static readonly SOLD_CANNED = /^canned\b/i;

  static readonly DRIED_LINE = /\bdried\b/i;

  // What the list calls a canned bean it has under another name.
  static readonly CANNED_NAMES: [RegExp, string][] = [
    [/^.*\b(cannellini|white kidney|great northern) beans$/i, 'white beans'],
    [/^.*\bblack[- ]eyed peas$/i, 'blackeyed peas'],
  ];

  // Steel cut oats are far heavier than the rolled ones a cup weight means.
  static readonly STEEL_CUT = /steel[- ]cut|cortada/i;

  // Another entry this close in calories is taken to be the same food.
  static readonly SIMILAR_CALORIES = 0.1;

  // A food with this portion counts its plain "cup" in the shell, as pistachios do.
  static readonly SHELLED_CUP = 'cup, without shell';

  // A "snack-size" slice is listed too, a third of the usual one.
  static readonly USUAL_SLICE = 'medium or regular slice';

  static readonly SIZED_SLICE = /\b(thin|thick|small|large)\b/i;

  static readonly HERBS_BY_PART: string[] = [
    ListFood.Basil,
    ListFood.Cilantro,
    ListFood.Parsley,
  ];

  static readonly HERB_PART = /\b(leaf|leaves|sprigs?)\b/i;

  static readonly SHEET = /\bsheets?\b/i;
}
