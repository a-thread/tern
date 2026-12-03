/**
 * A food's name without the brand repeated in it. Open Food Facts names often run
 * "Almond Milk - Almond Breeze - Almond Breeze": repeated parts go, and so does a part that is
 * only the brand, which is shown on its own. A name that is nothing but the brand stays.
 */
export function cleanFoodName(name: string, brand?: string | null): string {
  const key = (part: string) => part.trim().toLowerCase();
  const parts = name.split(/\s+-\s+/).map((p) => p.trim()).filter(Boolean);
  const unique = parts.filter(
    (p, i) => parts.findIndex((q) => key(q) === key(p)) === i,
  );
  const brandKey = brand ? key(brand) : null;
  const withoutBrand = brandKey
    ? unique.filter((p) => key(p) !== brandKey)
    : unique;
  const kept = withoutBrand.length ? withoutBrand : unique;
  return kept.length ? kept.join(' - ') : name.trim();
}
