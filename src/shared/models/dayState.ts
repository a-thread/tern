/**
 * Frozen: would have broken the streak, but a freeze covered it.
 * Unwell: chosen by the user; holds the streak without a rest day or freeze.
 */
export enum DayState {
  Goal = 'goal',
  Partial = 'partial',
  Rest = 'rest',
  Frozen = 'frozen',
  Unwell = 'unwell',
  None = 'none',
}
