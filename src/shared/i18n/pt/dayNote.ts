import type { dayNote as en } from '../en/dayNote';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const dayNote: Messages<typeof en> = {
  dayNoteField: {
    energyAchesSleepAnything:
      'Energy, aches, sleep, anything that shaped the day…',
    noteAboutYourDay: 'Note about your day',
    charactersLeft: '{{left}} characters left',
  },
  dayNote: {
    canNoLongerBe:
      '{{dayLabel}} can no longer be changed. Copy your note if you want to keep it.',
    removeThisNote: 'Remove this note?',
    sNoteWillBe: '{{dayLabel}}’s note will be deleted.',
    note: 'Note',
    howIsYourBody: 'How is your body today?',
    howWasYourBody: 'How was your body?',
    removeSNote: 'Remove {{dayLabel}}’s note',
  },
};
