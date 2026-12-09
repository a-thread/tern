/** Text used by more than one tab. */
export const shared = {
  /** Inside a sentence: "No lunch today". */
  when: { today: 'today', yesterday: 'yesterday' },
  /** Joining a list: "walk and swim". */
  list: { and: '{{first}} and {{next}}', or: '{{first}} or {{next}}' },
  action: {
    remove: 'Remove',
    undo: 'Undo',
    notNow: 'Not now',
    cancel: 'Cancel',
    save: 'Save',
    close: 'Close',
    back: 'Back',
    add: 'Add',
    done: 'Done',
    less: 'Less',
    more: 'More',
  },
  tabHeader: { settings: 'Settings' },
  calorieTargetPicker: {
    caloriesPerDay: 'calories per day',
  },
  intakeInfoSheet: {
    close: 'Close',
  },
  intakeInfoCopy: {
    aboutYourTargetZone: 'About your target zone',
    aRangeToLand: 'A range to land in over the day, not a line to stay under.',
    theZoneStartsAround:
      'The zone starts around your calorie target, about 15% either side. You can set your own under Calorie & macro targets.',
    beingBelowOrAbove:
      'Being below or above it is just information. Tern never warns you and it never affects your streak or waypoints.',
    changeTheZone: 'Change the zone',
    aboutYourMacroTargets: 'About your macro targets',
    targetsAreAReference: 'Targets are a reference point, not a limit.',
    proteinIsAMinimum:
      'Protein is a minimum to reach, so its bar has a mark at your target and keeps filling past it. Carbs and fat are guides to fill toward.',
    proteinCarbsAndFat: 'Protein, carbs and fat are all guides to fill toward.',
    thePercentagesAreYour:
      "The percentages are your split: each macro's share of the energy in your targets. Change the split, or pick a preset, under Settings, then Calorie & macro targets.",
    fiberFollowsCalories:
      'Fiber is a minimum too, never a limit. It follows your calorie target: {{grams}} g for every {{calories}} calories.',
    fiberFollowsGuideline:
      'Fiber is a minimum too, never a limit, set at the usual guideline of {{grams}} g for every {{calories}} calories.',
    fiberSetByYou:
      'Fiber is a minimum too, never a limit. Yours is {{grams}} g, which you set under Calorie & macro targets.',
    aboutFiber: 'About fiber',
    manyFoodsDontListFiber:
      "Many foods don't list fiber, so your total is often a floor.",
    unknownNotZero:
      "When a food has no fiber figure, Tern counts it as unknown rather than zero, and the day's total gets a + to show there may be more.",
    whereFiberIsMissing:
      'Common foods usually have it. Packaged foods and recipes are the most often missing it. When you add a food by hand, you can type its fiber in.',
    thePercentageIsYourMinimum:
      "The percentage is how much of your minimum you've reached.",
    changeTheMinimum: 'Change the minimum',
  },
  intakeBars: {
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    fiber: 'Fiber',
    sNutrition: "{{dayWord}}'s Nutrition",
    calories: 'Calories',
    aboutYourTargetZone: 'About your target zone',
    targetZone: 'Target zone',
    cal: '{{calories}} cal',
    withinYourZone: 'Within your zone',
    belowYourZoneSo: 'Below your zone so far',
    aboveYourZone: 'Above your zone',
    processingLevels: 'Processing levels',
    aboutNovaProcessingLevels: 'About NOVA processing levels',
    cal2: '{{calories}} cal · {{percent}}%',
    macros: 'Macros',
    aboutYourMacroTargets: 'About your macro targets',
    min: ' (min)',
    theBarsShowEach:
      "Each bar is a group's share of the day's food, by energy (or servings). There's no target. Levels come from Open Food Facts, and you can change one on any food.",
    aboutFiber: 'About fiber',
  },
  loadingBird: {
    loading: 'Loading',
  },
  customSplitSheet: {
    customSplit: 'Custom split',
    close: 'Close',
    lower: 'Lower {{macro}}',
    raise: 'Raise {{macro}}',
    total: 'Total',
    totalMustEqual100: 'Total must equal 100%',
    update: 'Update',
  },
  macroSplitPicker: {
    macroSplit: 'Macro split',
    custom: 'Custom',
    setYourOwnSplit: 'Set your own split',
    gramTargetsAssumeAbout:
      'Gram targets assume about {{calorieTarget}} calories a day: {{protein}}g protein, {{carbs}}g carbs, {{fat}}g fat.',
  },
  macroLabel: {
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
  },
  mealCheckInToggleRow: {
    askHowMealsWent: 'Ask how meals went',
    aQuickNoteOn: 'A quick note on how full you are and how you feel',
  },
  foodTypeInfo: {
    foodInItsNatural:
      'Natural, or simply cooked, frozen or dried. Kitchen staples like oil, butter and flour count too.',
    freshOrFrozenFruit:
      'Fruit, vegetables, eggs, plain meat and fish, milk, rice, oats, beans.',
    wholeFoodsWithSalt:
      'Whole foods with salt, sugar or oil added, or canned, cured or fermented.',
    freshBakedBreadCheese:
      'Fresh bread, cheese, canned beans, tinned tuna, ham, salted nuts.',
    industrialProductsUsuallyWith:
      "Made with ingredients you wouldn't cook with, like emulsifiers or sweeteners.",
    softDrinksPackagedSnacks:
      'Soft drinks, packaged snacks, sweetened cereals, instant noodles, hot dogs.',
  },
  novaInfoSheet: {
    aboutProcessingLevels: 'About processing levels',
    close: 'Close',
    novaIsAFood:
      'NOVA rates how processed a food is. It describes the food, not whether you should eat it.',
    nova: '{{label}} · NOVA {{levels}}',
    forExample: 'For example: ',
  },
  popupCard: {
    close: 'Close',
    seeYourJourney: 'See your journey ›',
  },
  stepGoalSlider: {
    stepsPerDay: 'steps per day',
    dailyStepGoal: 'Daily step goal',
    steps: '{{shown}} steps',
    steps2: '{{steps}} steps',
  },
  tipOverlay: {
    of: '{{position}} of {{total}}',
    ofSkipTips: '{{position}} of {{total}} · Skip tips',
    gotIt: 'Got it',
  },
  bottomSheet: {
    close: 'Close',
  },
  sheetChrome: {
    cancel: 'Cancel',
    back: 'Back',
  },
  waterGlass: {
    glassPercentFull: 'Glass {{percent}} percent full',
  },
  waterMessage: {
    goalReachedNicelyDone: 'Goal reached. Nicely done.',
    aFreshGlassWhenever: 'A fresh glass, whenever you are ready.',
    nearlyThere: 'Nearly there.',
    overHalfway: 'Over halfway.',
    offToAGood: 'Off to a good start.',
    theFirstSipsCount: 'The first sips count.',
  },
  waterCard: {
    enterAnAmountUp:
      'Enter an amount up to {{toDisplayVolume}} {{volumeLabel}}.',
    ofPastYourGoal: 'of {{volume}} · {{volume2}} past your goal',
    of: 'of {{volume}} · {{waterMessage}}',
    water: 'Water',
    of2: '{{volume}} of {{volume2}}',
    goalReachedNicelyDone: 'Goal reached. Nicely done.',
    addOfWater: 'Add {{volume}} of water',
    addAnotherAmountOf: 'Add another amount of water',
    other: 'Other',
    amountIn: 'Amount in {{volumeLabel}}',
    amountOfWaterIn: 'Amount of water in {{volumeLabel}}',
    add: 'Add',
    undoLast: 'Undo last ({{volume}})',
  },
  weightTrend: {
    goal: 'goal {{number}}',
  },
  zoneStepper: {
    minimum: 'minimum',
    maximum: 'maximum',
    lowerTheZone: 'Lower the zone {{label}}',
    raiseTheZone: 'Raise the zone {{label}}',
  },
  useConnectHealth: {
    isConnected: '{{healthApp}} is connected.',
    isConnectedAllowTern:
      '{{healthApp}} is connected. Allow Tern to read workouts in {{healthApp}} to count them.',
    isntAvailableOnThis: "{{healthApp}} isn't available on this device.",
    ternStillNeedsPermission: 'Tern still needs permission to read your steps.',
    couldntConnectPleaseTry:
      "Couldn't connect {{healthApp}} — please try again.",
  },
  confirm: {
    cancel: 'Cancel',
  },
  healthApp: {
    /** What the phone's health app is called: Apple's is "Salud" in Spanish, "Saúde" in Portuguese. */
    apple: 'Apple Health',
    google: 'Health Connect',
    settingsHealthDataAccess:
      'Settings > Health > Data Access & Devices > Tern',
  },
  storeApp: {
    googlePlay: 'Google Play',
    theAppStore: 'the App Store',
  },
} as const;
