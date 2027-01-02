/** "1 tsp each cumin, paprika and salt" as a line for each of them. */
export function spreadEach(raw: string): string[] {
  const found =
    /^\s*([\d½⅓⅔¼¾⅛][\d½⅓⅔¼¾⅛\/ .]*\s*(?:teaspoons?|tsps?|tablespoons?|tbsps?|cups?|pinch)\.?)\s+each\b\s*:?\s*(?:of )?(.+)$/i.exec(
      raw.replace(/\([^()]*\)/g, ' ').replace(/\([^()]*\)/g, ' '),
    );
  if (!found) return [raw];
  const foods = found[2]
    .replace(/\s+(?:or)\s+[^,]*/gi, '')
    .split(/\s*,\s*(?:and\s+)?|\s+(?:and|&|\+)\s+/i)
    .filter((food) => /\p{L}/u.test(food));
  return foods.length > 1 ? foods.map((food) => `${found[1]} ${food}`) : [raw];
}
