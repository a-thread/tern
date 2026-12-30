import { skein, type Group } from './migration';

/**
 * Smaller, sparser flocks for screens with something else to look at. Their colours are the same in
 * light and dark, as every sky they cross is dark.
 */
export class QuietSkies {
  /** A whole screen behind a card: the loop goes above the card, a far line passes below. */
  // prettier-ignore
  static readonly AROUND_CARD: Group[] = [
    skein({ height: 0.86, swell: 0.025, loop: 0, lapMs: 32000, lead: 0.62, color: 'routeAhead' }, [
      [0.035, 4, 13], [0.06, -7, 12], [0.045, 8, 13], [0.08, -3, 12], [0.04, -8, 13],
    ]),
    skein({ height: 0.19, swell: 0.02, loop: 0.07, lapMs: 22000, lead: 0.45, color: 'onPopupSoft' }, [
      [0.035, -4, 19], [0.045, 8, 17], [0.06, -9, 16], [0.035, 3, 18], [0.075, -6, 17],
      [0.045, 9, 15], [0.04, -2, 18],
    ]),
  ];

  /** A short band of sky: one small line, far off, looping as it crosses. */
  // prettier-ignore
  static readonly BAND: Group[] = [
    skein({ height: 0.74, swell: 0.05, loop: 0.27, lapMs: 18000, lead: 0.5, color: 'routeAhead' }, [
      [0.04, -2, 15], [0.05, 4, 14], [0.065, -5, 13], [0.04, 2, 15], [0.08, -3, 14],
      [0.045, 5, 13],
    ]),
  ];

  /** The sky over a rest or unwell day's log: slow, and above the tern. */
  // prettier-ignore
  static readonly CALM_SCENE: Group[] = [
    skein({ height: 0.41, swell: 0.03, loop: 0.13, lapMs: 28000, lead: 0.5, color: 'onPopupSoft' }, [
      [0.035, -2, 13], [0.05, 4, 12], [0.06, -4, 11], [0.04, 2, 13], [0.075, -3, 12],
      [0.045, 4, 11],
    ]),
  ];
}
