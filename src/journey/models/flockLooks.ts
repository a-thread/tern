import { flockColors } from '@shared/theme';
import { t } from '@shared/i18n/i18n';

/**
 * How each friend looks in a ternary's flock: one of eight tern poses from design's Arctic
 * Tern Flying Logo set, each baked in its colour from `flockColors` (built by
 * scripts/buildFlockIcons.ts, in this order). Everyone chooses theirs when they start or
 * join a ternary (`TernaryMember.look`), so the map, the Flying today list and their
 * postcards' stamps all agree on who's who.
 */
export class FlockLooks {
  /** Each look's colour, for its name ("Mint tern"); in `flockColors` order. */
  static readonly NAMES = [
    t('journey.flockLooks.white'),
    t('journey.flockLooks.mint'),
    t('journey.flockLooks.gold'),
    t('journey.flockLooks.salmon'),
    t('journey.flockLooks.lavender'),
    t('journey.flockLooks.sky'),
    t('journey.flockLooks.lime'),
    t('journey.flockLooks.steel'),
  ];

  /** Whole names, so each language can place and case the colour ("Charrán menta"). */
  private static readonly TERNS = [
    t('journey.flockLooks.terns.white'),
    t('journey.flockLooks.terns.mint'),
    t('journey.flockLooks.terns.gold'),
    t('journey.flockLooks.terns.salmon'),
    t('journey.flockLooks.terns.lavender'),
    t('journey.flockLooks.terns.sky'),
    t('journey.flockLooks.terns.lime'),
    t('journey.flockLooks.terns.steel'),
  ];

  /** What a look is called, for choosing it and for a screen reader: "Mint tern". */
  static nameOf(look: number) {
    return FlockLooks.TERNS[look % FlockLooks.TERNS.length];
  }

  static readonly SOURCES = [
    require('../../../assets/flock/flock-banking-turn.png'),
    require('../../../assets/flock/flock-curving-flight.png'),
    require('../../../assets/flock/flock-downstroke.png'),
    require('../../../assets/flock/flock-level-glide.png'),
    require('../../../assets/flock/flock-rising-arc.png'),
    require('../../../assets/flock/flock-sharp-sweep.png'),
    require('../../../assets/flock/flock-streamlined-flight.png'),
    require('../../../assets/flock/flock-upward-sweep.png'),
  ];

  /** The tern image for a look. */
  static source(look: number) {
    return FlockLooks.SOURCES[look % FlockLooks.SOURCES.length];
  }

  /** The colour for a look, the same as its bird's. */
  static color(look: number): string {
    return flockColors[look % flockColors.length];
  }
}
