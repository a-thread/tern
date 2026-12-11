/** The Trends tab. `{{range}}` is one of `range.inWords`. */
export const trends = {
  title: 'Trends',
  noise: 'Averages smooth out day-to-day noise.',
  noiseWithWeight:
    'Averages smooth out day-to-day noise. Single-day weight changes are mostly water and rarely meaningful.',
  dailyAverage: 'daily average {{range}}',
  lastDays: 'Last {{days}} days',
  lastSixMonths: 'Last 6 months',

  range: {
    tab: { week: 'Week', month: 'Month', sixMonths: '6 months', all: 'All' },
    inWords: {
      week: 'in the last 7 days',
      month: 'in the last 30 days',
      sixMonths: 'in the last 6 months',
    },
  },

  /** Chart legends, and what a tapped day reads as. */
  legend: {
    goal: 'goal',
    note: 'note',
    trend: 'trend',
    dailyRange: 'daily range',
  },
  day: {
    goal: 'goal met',
    partial: 'partial',
    rest: 'rest',
    frozen: 'freeze',
    none: 'no steps',
  },
  tappedDay: {
    goal: 'goal met',
    partial: 'partial',
    rest: 'rest day',
    frozen: 'covered by a streak freeze',
    none: 'no steps',
  },

  consistency: {
    title: 'Consistency',
    longestStreak_one: 'Your longest streak in this period is {{count}} day.',
    longestStreak_other:
      'Your longest streak in this period is {{count}} days.',
  },

  steps: {
    title: 'Steps',
    value: '{{steps}} steps',
    valueADay: '{{steps}} steps a day',
    readingOff:
      'Reading steps is off. Turn it on in Settings → Health data to see this.',
    connect: 'Connect step data in Settings → Health data to see this.',
    unavailable: "Steps can't be read on this phone.",
    goalDays: 'goal days',
    restDays: 'rest days',
    longestStreak: 'longest streak',
    strongest: '{{steps}} steps — your strongest day',
    quietest: '{{steps}} steps — your quietest',
    note: 'Patterns like these are just information — useful for planning, not a reason to push harder on a slow day.',
  },

  weight: {
    title: 'Weight',
    trend: 'Trend',
    trendLastMonth: 'Trend · last month',
    trendWithGoal: 'Trend · goal {{goal}}',
    fromGoal: '{{amount}} from goal',
    point: '{{weight}} trend',
    noChange: 'No change',
    band: 'The shaded band shows a typical day-to-day swing: normal fluctuation, not change.',
    bandWidth:
      "The shaded band shows a typical day-to-day swing, about {{width}} wide. That's normal fluctuation, not change.",
    emptyTitle: 'Not enough weigh-ins here yet',
    emptyLongerRange:
      'Log at least two weigh-ins in this range to see a trend. Try a longer range.',
    emptyLogMore:
      'Log at least two weigh-ins in this range to see a trend. Tern can then draw a line that filters out daily noise.',
    entries: 'Entries',
    noEntries: 'No entries yet',
    logFirst: 'Log your first weight from Today',
    note: 'Weight moves for many reasons — sleep, salt, hydration, time of day. The trend line is the part worth watching.',
  },

  food: {
    calories: 'Calories',
    macros: 'Macros',
    protein: 'protein',
    carbs: 'carbs',
    fat: 'fat',
    average: 'daily average · last {{days}} days',
    none: 'no food logged yet',
    target: 'target {{calories}}',
  },

  energy: {
    title: 'Energy estimate',
    perDay: '{{calories}} a day',
    period: 'what you seem to use · last {{weeks}} weeks',
    learning:
      'still learning: needs {{days}} logged days and {{weighIns}} weigh-ins',
    chart: 'Estimated energy use and logged intake by week',
    weekUse: 'use {{calories}}',
    weekLogged: 'logged {{calories}}',
    legendUse: 'what you seem to use',
    legendLogged: 'logged intake',
  },

  movement: {
    title: 'Active minutes',
    minutes: '{{minutes}} min',
    minutesInAll: '{{minutes}} min in all',
    distanceInAll: '{{distance}} in all',
    none: 'no movement logged yet',
    average: 'a day on average {{range}} · goal day at {{goal}} min',
  },

  water: {
    title: 'Water',
    valueADay: '{{amount}} a day',
    none: 'no water logged yet',
    average: 'daily average {{range}} · goal {{goal}}',
  },

  mood: {
    title: 'Mood & stress',
    none: 'No check-ins in this range yet.',
    average: 'average {{range}} · out of 10',
    figure: { mood: 'Mood {{score}}', stress: 'Stress {{score}}' },
    point: { mood: 'mood {{score}}', stress: 'stress {{score}}' },
  },

  digestion: {
    title: 'Digestion',
    none: 'Nothing logged in this range yet.',
    figure: '{{rating}} · {{word}}',
    average_one: '{{count}} logged {{range}} · average out of 5',
    average_other: '{{count}} logged {{range}} · average out of 5',
    point: 'rated {{rating}}',
    fiberADay: 'fiber a day · last {{days}} days',
  },
  sleep: {
    title: 'Sleep',
    none: 'No nights in this range yet.',
    aNight: '{{length}} a night',
    usually_one: 'Usually asleep by {{time}} · {{count}} night {{range}}',
    usually_other: 'Usually asleep by {{time}} · {{count}} nights {{range}}',
    chart: 'Sleep, {{length}} a night on average, usually from {{time}}',
    usuallyRated_one:
      'Usually asleep by {{time}} · {{count}} night {{range}} · rated {{rating}} on average',
    usuallyRated_other:
      'Usually asleep by {{time}} · {{count}} nights {{range}} · rated {{rating}} on average',
    keyLabel:
      'Each bar runs from bedtime to waking, paler for {{low}} and fuller for {{high}}; outlined nights are not rated.',
    notRated: 'Not rated',
    logANight: '+ Log a night',
  },
  notes: {
    title: 'Notes',
    days_one: '{{count}} day',
    days_other: '{{count}} days',
    withNote: 'with a note {{range}}',
    noneInRange: 'No notes in this range yet. Add one from Today.',
    none: 'No notes yet. Write one from Today: how your body feels, what got in the way, anything worth remembering.',
    tapNote: 'Tap a note to see that day’s steps and food beside it.',
  },
} as const;
