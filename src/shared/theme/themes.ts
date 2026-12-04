import { font } from './index';
import { darkColors, lightColors, type Palette } from './palette';

type Tier = 1 | 2 | 3 | 4;

/** Today's hero, by progress toward the step goal. */
type Skies = Record<'midday' | 'dawn' | 'goalReached', readonly string[]>;

/** Spread one and add layout rather than re-declaring font, size and colour. */
const typographyFor = (colors: Palette) =>
  ({
    /** A tab's big title ("Today", "Food"). */
    screenTitle: {
      fontFamily: font.display,
      fontSize: 28,
      color: colors.ink,
      letterSpacing: -0.3,
    },
    /** A row's main line. */
    rowTitle: { fontFamily: font.medium, fontSize: 14, color: colors.ink },
    /** A card or section heading. */
    heading: { fontFamily: font.semibold, fontSize: 15, color: colors.ink },
    /** A big figure on a card. */
    stat: { fontFamily: font.displayMedium, fontSize: 24, color: colors.ink },
    /** A card's small title. */
    label: { fontFamily: font.semibold, fontSize: 11.5, color: colors.ink2 },
    /** The secondary line under a row's title. */
    caption: { fontFamily: font.body, fontSize: 11.5, color: colors.ink2 },
    /** Fine print under a figure. 11 is the smallest text size in the app. */
    small: { fontFamily: font.body, fontSize: 11, color: colors.ink2 },
    /** A chart axis, ruler tick or slider end label: the smallest size, in the quietest ink. */
    tick: { fontFamily: font.body, fontSize: 11, color: colors.ink3 },
    /** Supporting copy, a step up from a caption. */
    meta: { fontFamily: font.body, fontSize: 12.5, color: colors.ink2 },
  }) as const;

const themeFor = (
  colors: Palette,
  skies: Skies,
  tierTextColors: Record<Tier, string>,
) => ({
  colors,
  skies,
  typography: typographyFor(colors),
  /** NOVA processing tiers. Information, not judgment. */
  tierColors: {
    1: colors.kelp,
    2: colors.kelp,
    3: colors.sun,
    4: colors.coralFill,
  } as Record<Tier, string>,
  /** The number on a tier dot, readable on that dot's colour. */
  tierTextColors,
});

export type Theme = ReturnType<typeof themeFor>;

export const lightTheme: Theme = themeFor(
  lightColors,
  {
    midday: ['#3E5A6C', '#6E8CA0', '#A9C2CE'],
    dawn: ['#2E4257', '#5C6F92', '#A9849E', '#E0A98C'],
    goalReached: ['#3E5A6C', '#8B7C6B', '#E0A96D', '#F0C888'],
  },
  {
    1: lightColors.onAction,
    2: lightColors.onAction,
    3: lightColors.ink,
    4: lightColors.onAction,
  },
);

/** The same skies, dimmed so the hero isn't the brightest thing on a dark screen. */
export const darkTheme: Theme = themeFor(
  darkColors,
  {
    midday: ['#22333F', '#35505F', '#4A6B7C'],
    dawn: ['#1F2D3B', '#3B4762', '#68506A', '#8A5F52'],
    goalReached: ['#22333F', '#4C443F', '#7A5430', '#A87434'],
  },
  {
    1: darkColors.paper,
    2: darkColors.paper,
    3: darkColors.paper,
    4: darkColors.onAction,
  },
);

export function skyFor(skies: Skies, progress: number): readonly string[] {
  if (progress >= 1) return skies.goalReached;
  if (progress >= 0.7) return skies.dawn;
  return skies.midday;
}
