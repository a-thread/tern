class NamePatterns {
  // USDA description → name + detail ("Chicken breast" / "meat only, cooked, roasted"), at build time.
  // Segments that describe the animal or the data set, not the food you'd log.
  static readonly NOISE =
    /^(broilers or fryers|all classes|all grades|separable lean( and fat)?|ns as to .*|nfs|includes .*|commercial|unprepared|year round average)$/i;
  // A cut or part that belongs in the name: "Chicken" + "breast" reads as "Chicken breast".
  static readonly PARTS =
    /^(breast|thigh|wing|drumstick|leg|loin|tenderloin|rib|ribs|chop|chops|steak|fillet|juice|kernels?|seeds?|leaves|florets|sauce|butter|flour|bran|germ)$/i;
  // Parts that read before the head: "Beef, ground" is "Ground beef".
  static readonly PARTS_BEFORE = /^(ground)$/i;
  // Parts that only belong with one head: an egg's white is "Egg white", but rice's white is a color.
  static readonly PARTS_FOR: Record<string, RegExp> = {
    egg: /^(whites?|yolks?)$/i,
    eggs: /^(whites?|yolks?)$/i,
  };
  // A general head whose next segment names the actual food: "Fish, salmon" is "Salmon",
  // "Cheese, cheddar" is "Cheddar cheese".
  static readonly KIND_OF: Record<string, (kind: string) => string> = {
    fish: (k) => k,
    nuts: (k) => k,
    cheese: (k) => `${k} cheese`,
    yogurt: (k) => `${k} yogurt`,
    beans: (k) => `${k} beans`,
    bread: (k) => `${k} bread`,
    tea: (k) => `${k} tea`,
  };
  // A preparation or state, not a kind: "Cheese, nfs" or "Fish, raw" keep their head.
  static readonly PREP =
    /^(raw|cooked|hot|iced|plain|whole|regular|fresh|frozen|dried|canned|baked|boiled|roasted|grilled|steamed|fried|smoked|lowfat|low fat|nonfat|fat free|reduced fat|reduced sodium|unsalted|salted|sweetened|unsweetened|flavored|fruit|liquid|soy|with .*|from .*|made .*|as ingredient)$/i;
  // Details that mean a variant of the food rather than the food itself.
  static readonly VARIANT =
    /\b(creamed|deviled|benedict|canned|candied|honey|salted|seasoned|flavored|sweetened|fried|frozen|dried|stuffed|with|from|fat added|mix|instant|cocktail|imitation|substitute|nectar|total can contents|ns as to|roll|deli|loaf|luncheon|patty|patties|nuggets?|strips|tenders|coated|ready-to-heat)\b/i;
  static readonly PLAIN =
    /\b(raw|plain|whole|cooked|brewed|baked|boiled|roasted|fresh|regular)\b/i;
  // Portion wording that adds nothing: "(no ice)", ", NFS", "any size".
  static readonly PORTION_NOISE =
    /\s*\((no ice|with ice)\)|,\s*nfs\b|,?\s*any size\b/gi;
  // A weight or volume measure says less than a household one ("cup", "medium banana").
  static readonly WEIGHT_MEASURE = /^(fl oz|oz|ounce|g|gram|lb|pound)s?\b/i;
}

const sentence = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export function splitUsdaName(description: string): {
  name: string;
  detail?: string;
} {
  // Brackets hold asides ("(garbanzo beans, bengal gram)") whose commas aren't segments.
  const segments = description
    .replace(/\([^)]*\)/g, ' ')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && !NamePatterns.NOISE.test(s));
  if (!segments.length) return { name: description.trim() };

  const [head, ...rest] = segments;
  let name = head;
  let others = rest;
  const kindOf = NamePatterns.KIND_OF[head.toLowerCase()];
  const next = rest[0];
  if (
    kindOf &&
    next &&
    !NamePatterns.PREP.test(next) &&
    next.split(/\s+/).length <= 2 &&
    !/\b(or|and)\b/i.test(next)
  ) {
    name = kindOf(next);
    others = rest.slice(1);
  } else if (!/\s/.test(head)) {
    // A one-word head ("Chicken", "Apples") takes the first cut or part that follows it.
    const own = NamePatterns.PARTS_FOR[head.toLowerCase()];
    const i = rest.findIndex(
      (s) =>
        NamePatterns.PARTS.test(s) ||
        NamePatterns.PARTS_BEFORE.test(s) ||
        own?.test(s),
    );
    if (i >= 0) {
      name = NamePatterns.PARTS_BEFORE.test(rest[i])
        ? `${rest[i]} ${head}`
        : `${head} ${rest[i]}`;
      others = rest.filter((_, j) => j !== i);
    }
  }
  const detail = others.join(', ').toLowerCase();
  return detail ? { name: sentence(name), detail } : { name: sentence(name) };
}

/** Lower is plainer: picks "Egg, whole, raw" over "Egg, creamed" for "Egg". */
export function plainness(detail = ''): number {
  const words = detail.split(/[\s,]+/).filter(Boolean).length;
  return (
    words +
    (NamePatterns.VARIANT.test(detail) ? 10 : 0) -
    (NamePatterns.PLAIN.test(detail) ? 2 : 0)
  );
}

/** A portion label without dataset noise: "fl oz (no ice)" → "fl oz", "apple, any size" → "apple". */
export const cleanPortionLabel = (label: string) => {
  const l = label.replace(NamePatterns.PORTION_NOISE, '').trim();
  // RACC is USDA's "reference amount customarily consumed": a serving.
  return /^racc$/i.test(l) ? 'serving' : l.charAt(0).toLowerCase() + l.slice(1);
};

/** Household portions first; ounce and gram measures after. Order is otherwise kept. */
export function portionOrder(labels: string[]): number[] {
  return labels
    .map((l, i) => ({ i, weight: NamePatterns.WEIGHT_MEASURE.test(l) ? 1 : 0 }))
    .sort((a, b) => a.weight - b.weight || a.i - b.i)
    .map((x) => x.i);
}
