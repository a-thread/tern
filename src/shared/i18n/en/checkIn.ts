/** Mood and meal check-ins. */
export const checkIn = {
  checkIn: {
    mood: 'Mood',
    n1IsVeryLow: '1 is very low, 10 is great.',
    stress: 'Stress',
    n1IsCalm10: '1 is calm, 10 is very high.',
    checkIn: 'Check in',
    next: 'Next',
    notSet: '{{label}}, not set',
    outOf: '{{label}} {{score}} out of {{max}}',
    scaleTapASegment: '{{label}} scale, tap a segment to set it',
    setTo: 'Set {{label}} to {{score}}',
    raiseBy1: 'Raise {{label}} by 1',
    lowerBy1: 'Lower {{label}} by 1',
    thereAreNoRight:
      '{{hint}} There are no right answers. Tern only shows you the pattern over time.',
    thisWeek: 'This week',
    n7DayAverage: '7-day average',
    details: 'Details',
    date: 'Date',
    notSet2: 'Not set',
    removeSCheckIn: 'Remove {{dayLabel}}’s check-in',
  },
  noteField: {
    whereYouWereWho: 'Where you were, who with, how it tasted…',
    noteAboutThisMeal: 'Note about this meal',
    optional: 'Optional',
    charactersLeft: '{{left}} characters left',
  },
  digestion: {
    title: 'Digestion',
    howDidItGo: 'How did it go?',
    whatThisIs: 'Your latest bowel movement, stormy to sunny. Log each one.',
    pickOne: 'Tap how it went',
    rating: 'How it went',
    onlyForYou:
      "Only you see this. Nothing is scored or rewarded: it's here to look back on next to what you ate.",
    remove: 'Remove this one',
  },
  mealCheckIn: {
    yourSnack: 'your snack',
    howWasIt: 'How was it?',
    howWas: 'How was {{words}}?',
    howFullAreYou: 'How full are you?',
    fullness: 'Fullness',
    howDoYouFeel: 'How do you feel?',
    feeling: 'Feeling',
    noteOptional: 'Note (optional)',
    thereAreNoRight:
      'There are no right answers. Tern only shows you how meals tend to sit with you over time.',
    removeThisNote: 'Remove this note',
  },
} as const;
