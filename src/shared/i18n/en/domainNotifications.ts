/** The `domain` words that go out as notifications. */
export const domainNotifications = {
  /** What Android's settings call Tern's notifications. */
  reminders: {
    channel: 'Reminders',
    trialTitle_one: 'Your free trial ends in {{count}} day',
    trialTitle_other: 'Your free trial ends in {{count}} days',
    trialBody:
      'Tern Plus is billed after that unless you cancel in your app store.',
  },
  mealMessages: {
    lunch: 'Lunch',
    wheneverYoureReadyLog: 'Whenever you’re ready, log what you had.',
    lunchTime: 'Lunch time',
    hadSomethingToEat: 'Had something to eat? You can add it here.',
    whatDidLunchLook: 'What did lunch look like today?',
    takeYourTimeAdd: 'Take your time. Add lunch whenever it feels right.',
    midday: 'Midday',
    aLittleNoteAbout: 'A little note about lunch, if you’d like.',
    lunchBreak: 'Lunch break',
    enjoyYourLunchYou: 'Enjoy your lunch. You can add it afterward.',
    noonIsh: 'Noon-ish',
    whatsOnThePlate: 'What’s on the plate today?',
    ifYouveEatenTheres: 'If you’ve eaten, there’s a spot for it here.',
    dinner: 'Dinner',
    wheneverYoureReadyAdd: 'Whenever you’re ready, add what you had.',
    dinnerTime: 'Dinner time',
    hadDinnerYouCan: 'Had dinner? You can add it here.',
    whatDidDinnerLook: 'What did dinner look like tonight?',
    enjoyYourMealYou: 'Enjoy your meal. You can add it afterward.',
    windingDown: 'Winding down',
    aLittleNoteAbout2: 'A little note about dinner, if you’d like.',
    noRushAddIt: 'No rush. Add it whenever you’re ready.',
    thisEvening: 'This evening',
    anythingFromTonightYoud: 'Anything from tonight you’d like to remember?',
    supper: 'Supper',
    hopeDinnerWasA: 'Hope dinner was a good one. Add it when you’re ready.',
    timeToEat: 'Time to eat',
    aLittleSomethingNow: 'A little something now, if you haven’t yet.',
    haveYouHadA: 'Have you had a chance to eat today?',
    aGoodMomentFor: 'A good moment for a bite to eat.',
    aGentleNudge: 'A gentle nudge',
    somethingToEatWould: 'Something to eat would be good about now.',
    takeALittleBreak: 'Take a little break and have something to eat.',
    lunchWheneverYouCan: 'Lunch, whenever you can fit it in.',
    timeForSomethingTo:
      'Time for something to eat before the evening winds down.',
    beforeBed: 'Before bed',
    haveYouEatenTonight:
      'Have you eaten tonight? A little something now helps later.',
    aGoodMomentFor2: 'A good moment for dinner, if you haven’t had it.',
    somethingToEatNow: 'Something to eat now, so you’re not hungry at bedtime.',
    dinnerOrEvenA: 'Dinner, or even a snack, before the night gets late.',
    evening: 'Evening',
    haveSomethingToEat: 'Have something to eat while there’s still time.',
  },
  reminderPlan: {
    dailyWeighIn: 'Daily weigh-in',
    weeklyWeighIn: 'Weekly weigh-in',
    todaysWeighInWhenever: 'Today’s weigh-in, whenever you’d like.',
    thisWeeksWeighIn: 'This week’s weigh-in, whenever you’d like.',
    water: 'Water',
    aGlassOfWater: 'A glass of water, if you feel like one.',
    moodCheckIn: 'Mood check-in',
    howAreYouFeeling:
      'How are you feeling today? A quick check-in, if you like.',
    medication: 'Medication',
    timeForWheneverYoure: 'Time for {{name}}, whenever you’re ready.',
    sundays: 'Sundays',
    mondays: 'Mondays',
    tuesdays: 'Tuesdays',
    wednesdays: 'Wednesdays',
    thursdays: 'Thursdays',
    fridays: 'Fridays',
    saturdays: 'Saturdays',
    and: '{{minutes}} and {{minutes2}}',
    everyDay: 'Every day, {{minutes}}',
    anEveningNudgeIf:
      'An evening nudge if today’s goal isn’t met yet, and a morning note when a freeze was used',
    everyHoursTo_one: 'Every hour, {{minutes}} to {{minutes2}}',
    everyHoursTo_other: 'Every {{count}} hours, {{minutes}} to {{minutes2}}',
  },
  streakAlerts: {
    restCoversSteps:
      'Reaching your step goal adds a day. If not, a rest day holds it.',
    restCoversStepsOrMovement:
      'Reaching your step or movement goal adds a day. If not, a rest day holds it.',
    restLeftSteps:
      'Reaching your step goal, or taking a rest day, keeps it going.',
    restLeftStepsOrMovement:
      'Reaching your step or movement goal, or taking a rest day, keeps it going.',
    keepsItGoingSteps: 'Reaching your step goal keeps it going.',
    keepsItGoingStepsOrMovement:
      'Reaching your step or movement goal keeps it going.',
    aStreakFreezeHas: ' A streak freeze has your back if not.',
    todaySoFar: 'Today so far',
    youreDaysIn_one: 'You’re {{count}} day in. {{keep}}{{freezeLine}}',
    youreDaysIn_other: 'You’re {{count}} days in. {{keep}}{{freezeLine}}',
    yourStreak: 'Your streak',
    daysAndCounting_one: '{{count}} day and counting. {{keep}}{{freezeLine}}',
    daysAndCounting_other:
      '{{count}} days and counting. {{keep}}{{freezeLine}}',
    thisEvening: 'This evening',
    yourDayStreakIs_one:
      "Your {{count}}-day streak is waiting on today's goal.{{freezeLine}}",
    yourDayStreakIs_other:
      "Your {{count}}-day streak is waiting on today's goal.{{freezeLine}}",
    freezeUsed: 'Freeze used',
    aStreakFreezeCovered_one:
      'A streak freeze covered yesterday, so your {{count}}-day streak still stands.',
    aStreakFreezeCovered_other:
      'A streak freeze covered yesterday, so your {{count}}-day streak still stands.',
    streakProtected: 'Streak protected',
    yesterdayWasCoveredBy_one:
      'Yesterday was covered by a freeze and your {{count}} day still stands.',
    yesterdayWasCoveredBy_other:
      'Yesterday was covered by a freeze and your {{count}} days still stand.',
  },
} as const;
