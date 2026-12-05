import { Lang, Language } from './i18n';
import { routeStops as esStops } from './es/routeStops';
import { ternFacts as esFacts } from './es/ternFacts';
import { routeStops as ptStops } from './pt/routeStops';
import { ternFacts as ptFacts } from './pt/ternFacts';

/** A stop's words: its name, the line when it's reached, and the facts on its card. */
export type StopText = { name: string; note: string; facts: readonly string[] };

/** Every stop of both routes, by id. */
export type StopTexts = Readonly<Record<string, StopText>>;

const FACTS: Partial<Record<Lang, readonly string[]>> = {
  [Lang.Es]: esFacts,
  [Lang.Pt]: ptFacts,
};
const STOPS: Partial<Record<Lang, StopTexts>> = {
  [Lang.Es]: esStops,
  [Lang.Pt]: ptStops,
};

/** The tern facts in the app's language; each list has the same facts in the same order. */
export const ternFactsFor = (english: readonly string[]): readonly string[] =>
  FACTS[Language.current] ?? english;

/** Stops with their words in the app's language; ids, places and distances stay as they are. */
export function inAppLanguage<T extends StopText & { id: string }>(
  stops: T[],
): T[] {
  const text = STOPS[Language.current];
  return text ? stops.map((s) => ({ ...s, ...text[s.id] })) : stops;
}
