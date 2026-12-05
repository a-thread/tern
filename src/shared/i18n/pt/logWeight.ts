import type { logWeight as en } from '../en/logWeight';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const logWeight: Messages<typeof en> = {
  logWeight: {
    editWeight: 'Edit weight',
    logWeight: 'Log weight',
    weight: 'Weight',
    add: 'Add {{amount}} {{weightLabel}}',
    subtract: 'Subtract {{amount}} {{weightLabel}}',
    dayToDayChanges:
      'Day-to-day changes are mostly water. Tern shows a smoothed trend instead.',
    skipWeighingIn: 'Skip weighing in {{dayWord}}',
    skip: 'Skip {{dayWord}}',
    thisWeek: 'This week',
    n7DayAverage: '7-day average',
    details: 'Details',
    date: 'Date',
    units: 'Units',
    pounds: 'Pounds',
    kilograms: 'Kilograms',
  },
};
