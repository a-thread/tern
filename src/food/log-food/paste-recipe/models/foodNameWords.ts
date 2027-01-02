import { IngredientUnit } from './ingredientLine';

export class FoodNameWords {
  /** Words for the cut, state or kind, which the food can be found without. */
  static readonly DESCRIBING =
    /^(fresh|freshly|finely|roughly|thinly|frozen|dried|ground|ripe|packed|chopped|minced|diced|sliced|grated|shredded|crushed|drained|peeled|softened|melted|boneless|skinless|light|salted|unsalted|granulated|semisweet|semi-sweet|toasted|dry|very|chilled|julienned|shelled|generous|roughly-chopped|thick-cut|bone-in|store-bought|whole|unsweetened|jarred|stale|crusty|roasted|lightly|firmly|tightly|loosely|coarse|coarsely|flaky|flakey|cooking|organic|natural|creamy|good-quality|high-quality|pitted|medjool|lacinato|curly|flat-leaf|kashmiri|marcona|unbleached|uncooked|neutral|cracked|low-moisture|full-fat|lean|hot|cold|warm|lukewarm|boiling|sharp|seasoned|pure|fine|dark|baby|low-sodium|reduced-sodium|shaved|brick|brick-style|freshly-grated|freshly-shredded|uncured|runny|real|refined|smooth|english|rainbow|quick-cooking|european-style|unsulphured|solid|blanched|juicy|blackstrap|warmed|well-stirred|day-old|double-concentrated|100%|virgen|virgem|extra|extra-virgin|virgin|torn|dijon|old-fashioned|old|fashioned|shelf-stable|basmati|jasmine|fresc[oa]s?|picad[oa]s?|rallad[oa]s?|ralad[oa]s?|cubed|crumbled|halved|sifted|leftover|reserved|additional|homemade|prepared|slivered|seedless|sweetened|cooked|skin-on|shell-on|medium-sized|small-sized|large-sized|extra-sharp|light-tasting|good|aged|crispy|thick|thin|strong|bittersweet|regular|rubbed)$/i;

  // "garlic cloves" and "celery sticks" name the unit after the food.
  static readonly TRAILING_UNIT: [RegExp, IngredientUnit][] = [
    [/^(garlic) cloves?$/i, IngredientUnit.Clove],
    [/^(celery) (?:sticks?|stalks?|ribs?)$/i, IngredientUnit.Stalk],
  ];

  // "hot or sweet sausage" offers two kinds of one food, not two foods.
  static readonly EITHER =
    /\b(hot|mild|sweet|spicy|red|white|green|yellow|fresh|frozen|light|dark|salted|unsalted|cherry|grape|plum|sea|kosher) (or|o|ou) (?=\S+ )/i;

  static readonly ASIDE =
    /\s+(optional|(for|to) (garnish|serving|serve|topping|drizzling)\b.*|I (used|use|like|prefer)\b.*|plus\b.*|patted dry\b.*|cut (up )?(in|into)\b.*|from (about )?\d.*|para (decorar|servir)\b.*|(at |to )?room temp(erature)?\b.*|(firmly|lightly) packed|from the .*|boiled without .*|(melted|cooled) and .*)$/i;

  // The cut written after the food, with no comma: "carrots trimmed and finely chopped".
  static readonly TRAILING_CUT =
    /(\s+(and|&))?\s+((finely|roughly|thinly|coarsely|freshly)\s+)?(minced|chopped|diced|sliced|grated|shredded|crushed|peeled|trimmed|halved|quartered|deseeded|seeded|crumbled|beaten|cubed|slivers|slithers|rinsed|drained|melted|softened|picked|florets)(\s+(in half|into .*))?$/i;

  static readonly CUT =
    /^(minced|chopped|diced|sliced|grated|shredded|crushed|peeled|cored|trimmed|halved|cubed|torn|shaved)$/i;

  static readonly LEADING_CUTS =
    /^(?:(?:(?:finely|roughly|thinly|coarsely|freshly) )?(?:minced|chopped|diced|sliced|grated|shredded|crushed|peeled|cored|trimmed|halved|cubed|shaved|cooked|deveined|rinsed|drained)(?:,| and| &| or|,? ?\/) ?)+(?=(?:(?:finely|roughly|thinly|coarsely|freshly) )?(?:minced|chopped|diced|sliced|grated|shredded|crushed|peeled|cored|deveined|cubed|drained)\b)/i;

  static readonly VAGUE = /^((small|large) )?(handfuls?|pack|side)( of)?\s+/i;

  static readonly PART_OF =
    /^(sprigs?|squeeze|splash|drizzle|lots|(\d[\d./ -]*)?(-?inch|")? ?(piece|knob)|(-?inch|") (piece|knob))( of)?\s+/i;

  static readonly JUICED =
    /\bjuiced\b|\bjuice only\b|\bzest(?:ed)? (?:and|&) juiced?\b|\bjuice (?:and|&) zest\b/i;

  static readonly CITRUS = /^(lemon|lime|orange)s?$/i;

  static readonly UNMEASURED = /\b(to taste|as needed|al gusto|a gosto)\b/i;
}
