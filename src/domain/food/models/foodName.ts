/**
 * A food's name without the brand repeated in it. Open Food Facts names often run
 * "Almond Milk - Almond Breeze - Almond Breeze": repeated parts go, and so does a part that is
 * only the brand, which is shown on its own. A name that is nothing but the brand stays.
 */
export function cleanFoodName(name: string, brand?: string | null): string {
  const key = (part: string) => part.trim().toLowerCase();
  const parts = name
    .split(/\s+-\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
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

// Tags lose their punctuation, so these can't be worked out.
const TAGGED_BRANDS: Record<string, string> = {
  'a-w': 'A&W',
  'ben-jerry-s': "Ben & Jerry's",
  'coca-cola': 'Coca-Cola',
  'm-m-s': "M&M's",
};

/** Open Food Facts search sends brands as tags: "xx:trader-joe-s" is "Trader Joe's". Nothing else changes. */
export function brandName(brand: string): string {
  const tag = /^xx:(.+)$/.exec(brand)?.[1].trim();
  if (!tag) return brand;
  if (TAGGED_BRANDS[tag]) return TAGGED_BRANDS[tag];
  if (/[A-Z\s]/.test(tag)) return tag;
  // Initials: "h-e-b" is "H-E-B".
  if (/^\w(-\w)+$/.test(tag)) return tag.toUpperCase();
  return tag
    .replace(/(\w{2})-s(?=-|$)/g, "$1's")
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
