/** The setup wizard. */
export const welcome = {
  account: {
    syncedAndBackedUp: 'Synced and backed up, so a lost phone loses nothing',
    theSameTernOn: 'The same Tern on more than one phone',
    yoursNoAdsAnd: 'Yours: no ads, and nothing sold',
    keepYourDataSafe: 'Keep your data safe',
    youCanUseTern:
      'You can use Tern without an account. Create one with Tern Plus to back up your data and use Tern on other phones.',
    createAnAccount: 'Create an account',
    iAlreadyHaveAn: 'I already have an account',
    skip: 'Skip',
    keepOnThisPhone: 'Keep on this phone',
  },
  calorieTarget: {
    yourDailyCalorieTarget: 'Your daily calorie target',
    aStartingPointYou: 'A starting point. You can change it any time.',
    showIt: 'Show it',
    showIntakeBars: 'Show intake bars',
    caloriesAgainstASoft: 'Calories against a soft zone on Food and Today',
    adaptMyTarget: 'Adapt my target',
    learnsHowMuchEnergy:
      'Learns how much energy you use from your log and weight trend',
    aimingTo: 'Aiming to',
  },
  wizardStep: {
    skip: 'Skip',
    next: 'Next',
    stepOf: 'Step {{step}} of {{steps}}',
  },
  foodStyle: {
    foodLoggingOptions: 'Food logging options',
    pickWhatToTrack:
      'Pick what to track. Targets are for reference and never affect your waypoints.',
    trackCalories: 'Track calories',
    aDailyCalorieTarget: 'A daily calorie target and calorie counts',
    trackMacros: 'Track macros',
    proteinCarbAndFat: 'Protein, carb and fat targets',
    justWhatYouAte: 'Just what you ate and when, with no numbers.',
  },
  intro: {
    waypointsForLoggingMoving: 'Waypoints for logging, moving and resting',
    restDaysKeepYour: 'Rest days keep your streak going',
    targetsAreGuidesNothing:
      'Targets are guides: nothing is flagged, above or below',
    progressAnswersToYour: 'Progress answers to your pace',
    aMinuteOfSetup: 'A minute of setup, then Today is yours.',
    getStarted: 'Get started',
    skipSetup: 'Skip setup',
    iAlreadyHaveAn: 'I already have an account',
  },
  macroTargets: {
    yourMacroTargets: 'Your macro targets',
    aStartingPointYou: 'A starting point. You can change it any time.',
    showIt: 'Show it',
    showIntakeBars: 'Show intake bars',
    proteinCarbsAndFat:
      'Protein, carbs and fat against your targets on Food and Today',
    proteinAsAMinimum: 'Protein as a minimum',
    somethingToReachNot: 'Something to reach, not a limit',
  },
  remindersStep: {
    aNudgeNowAnd: 'A nudge now and then?',
    remindersGoQuietOnce:
      'Reminders go quiet once something is done, and on rest days.',
    turnOnReminders: 'Turn on reminders',
    mealReminders: 'Meal reminders',
    ifAMealIs: '{{meals}}, if a meal is still open',
    remindersToEat: 'Reminders to eat',
    withNothingToLog: '{{eat}}, with nothing to log',
    weighInReminder: 'Weigh-in reminder',
  },
  steps: {
    stepsComeFromYour: 'Steps come from your phone',
    ternReadsYourSteps:
      'Tern reads your steps and workouts from {{healthApp}}, and never shares them.',
    ternReadsYourSteps2:
      'Tern reads your steps from {{healthApp}}, and never shares them.',
    connected: 'Connected',
    countStepsWithoutTyping: 'Count steps without typing them in',
    connect: 'Connect {{healthApp}}',
    connect2: 'Connect',
    install: 'Install {{healthApp}}',
    install2: 'Install',
    update: 'Update {{healthApp}}',
    update2: 'Update',
    installFirst: 'Install it to count steps without typing them in',
    updateFirst: 'Update it to count steps without typing them in',
    dailyStepGoal: 'Daily step goal',
  },
  targetZone: {
    yourTargetZone: 'Your target zone',
    theRangeShownOn:
      'The range shown on your intake bars. Above or below it is just information, and never flagged.',
    zoneFromToCalories: 'Zone from {{min}} to {{max}} calories',
    low: 'Low',
    high: 'High',
    itStarts15Either:
      'It starts 15% either side of your target. Skip to keep it following your target.',
  },
  track: {
    whatToKeepTrack: 'What to keep track of',
    pickAFewYou: 'Pick a few. You can change all of this in Settings.',
    alongsideYourSteps: 'Alongside your steps',
    food: 'Food',
    mealsWithCaloriesAnd: 'Meals, with calories and macros or without',
    weight: 'Weight',
    shownAsAWeekly: 'Shown as a weekly trend',
    water: 'Water',
    glassesThroughTheDay: 'Glasses through the day',
    moodAndStress: 'Mood and stress',
    aShortDailyCheck: 'A short daily check-in',
    sleep: 'Sleep',
    fromARingOrWatch: 'From a ring or watch, or logged by hand',
    movement: 'Movement',
    swimsRidesLiftingAnd: 'Swims, rides, lifting and classes steps miss',
    stepsAreAlwaysPart:
      'Steps are always part of Tern. Movement is a second way to a goal day.',
    units: 'Units',
    poundsOunces: 'Pounds, ounces',
    kilogramsMl: 'Kilograms, ml',
  },
} as const;
