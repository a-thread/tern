/**
 * Frozen: would have broken the streak, but a freeze covered it.
 * Sick: chosen by the user; holds the streak without a rest day or freeze.
 */
export enum DayState {
  Goal = 'goal',
  Partial = 'partial',
  Rest = 'rest',
  Frozen = 'frozen',
  Sick = 'sick',
  None = 'none',
}
