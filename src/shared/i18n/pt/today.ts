import type { today as en } from '../en/today';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const today: Messages<typeof en> = {
  dayNoteCard: {
    notes: 'Notes',
    note: 'Note',
    addANote: 'Add a note',
    howIsYourBody: 'How is your body today?',
    howWasYourBody: 'How was your body yesterday?',
  },
  doneList: {
    nothingLoggedThisDay: 'Nothing logged this day.',
    todaySoFar: 'Today so far',
    mealsLogged: 'Meals logged',
    cal: ' · {{calories}} cal',
    weighedIn: 'Weighed in',
    skippedWeighIn: 'Skipped weigh-in',
    moodCheckIn: 'Mood check-in',
    moodStress:
      'Mood {{mood}} · {{scoreWord}} · Stress {{stress}} · {{scoreWord2}}',
    took: 'Took {{name}}',
    water: 'Water',
    of: '{{volume}} of {{volume2}}',
    moved: 'Moved {{movementSummary}}',
    includesWorkoutsFrom: 'Includes workouts from {{healthAppName}}',
    addMoreOrChange: 'Add more, or change one',
    movementGoalReached: 'Movement goal reached',
    stepGoalReached: 'Step goal reached',
    steps: '{{steps}} steps',
  },
  gettingStarted: {
    connect: 'Connect {{healthAppName}}',
    setYourStepGoal: 'Set your step goal',
    reviewReminders: 'Review reminders',
    gettingStarted: 'Getting started',
    ofDone: '· {{done}} of {{total}} done',
    hideGettingStarted: 'Hide getting started',
  },
  leftToDoList: {
    leftToDo: 'Left to do',
    leftFromYesterday: 'Left from yesterday',
    checkIn: 'Check in',
    howAreYourMood: 'How are your mood and stress today?',
    howWereYourMood: 'How were your mood and stress yesterday?',
    take: 'Take {{name}}',
    due: 'Due {{minutes}}',
    markDueTaken: 'Mark {{name}} due {{minutes}} taken',
    markTaken: 'Mark taken',
    logWeight: 'Log weight',
    last: 'Last: {{weight}}, {{loggedAt}}',
    noWeightLoggedYet: 'No weight logged yet',
  },
  restDayHero: {
    restDay: 'Rest day',
    yourStreakIsSafe: 'Your streak is safe. Nothing you need to do today.',
    restDaySettings: 'Rest day settings',
  },
  restDayLists: {
    logSomething: 'Log something',
  },
  greeting: {
    hello: 'Hello',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
  },
  noStepsLine: {
    readingStepsIsOff: 'Reading steps is off ›',
    readingStepsIsOffOrMove:
      'Reading steps is off, or move {{movementGoal}} min for a goal day ›',
    connectStepsOrMove:
      'Connect steps, or move {{movementGoal}} min for a goal day ›',
    connectStepsToStart: 'Connect steps to start a streak ›',
    minOfMovementMakes: '{{movementGoal}} min of movement makes a goal day',
    stepsCantBeRead: "Steps can't be read on this phone",
  },
  stepsHero: {
    yesterday: 'Yesterday',
    dayStreak: '{{streak}}-day streak',
    explainsStreaksAndFreezes: 'Explains streaks and freezes',
    days_one: '☀ {{count}} day',
    days_other: '☀ {{count}} days',
    streakFreezes_one: '{{count}} streak freeze',
    streakFreezes_other: '{{count}} streak freezes',
    goalReached: 'Goal reached · {{movementSummary}}',
    restDay: 'Rest day',
    aStreakFreezeCovered: 'A streak freeze covered this day',
    goalReachedSteps: 'Goal reached · {{stepGoal}} steps',
    toGo: '{{remaining}} to go',
    ofSteps: 'of {{stepGoal}} steps',
    logMovement: 'Log movement',
    moreMovement: '+ More movement',
    logMovement2: '+ Log movement',
  },
  targetSuggestionCard: {
    yourCalorieTarget: 'Your calorie target',
    yourTargetCouldBe:
      'Your target could be {{suggestion}} (from {{calorieTarget}})',
    youveBeenUsingAbout:
      "You've been using about {{kcal}} a day, from what you logged and your weight trend.",
    use: 'Use {{suggestion}}',
  },
  todayHeader: {
    waypoints: '{{shownWaypoints}} waypoints',
    showsYourWaypointsAnd: 'Shows your waypoints and streak',
  },
  waterTodoRow: {
    water: 'Water',
    of: '{{volume}} of {{volume2}}',
    addOfWater: 'Add {{volume}} of water',
  },
  dayRingLabel: {
    today: 'Today, {{longDate}}',
    notYet: 'not yet',
    restDayGoalReached: 'rest day, goal reached',
    restDay: 'rest day',
    restDaySetAutomatically: 'rest day, set automatically',
    coveredByAStreak: 'covered by a streak freeze',
    goalReachedByMovement: 'goal reached by movement',
    goalReached: 'goal reached',
    ofSteps: '{{steps}} of {{goal}} steps',
    ofMinutesMoved:
      '{{steps}}, {{minutes}} of {{movementGoalMinutes}} minutes moved',
  },
  weekStrip: {
    undoYesterdaysRestDay: "Undo yesterday's rest day?",
    youReachedYourGoal:
      'You reached your goal anyway, so the day still counts, and the rest day it used is free again.',
    yesterdayBecomesAMissed:
      "Yesterday becomes a missed day, which can end your streak. It can't be taken as a rest day again.",
    previousWeek: 'Previous week',
    nextWeek: 'Next week',
    undoYesterdaysRestDay2: "Undo yesterday's rest day",
    backToToday: 'Back to today',
    undoTodaysRestDay: "Undo today's rest day",
    takeTodayAsA: 'Take today as a rest day · {{restLeft}} left this week',
    thisWeeksRestDays: "This week's rest days are used · more on Monday",
  },
  useDayItems: {
    no: 'no {{meal}}',
  },
  leftToDo: {
    log: 'Log {{meal}}',
    ofMealsLogged: '{{covered}} of {{meals}} meals logged',
    noMealsLoggedYet: 'No meals logged yet',
  },
  restDetail: {
    steps: '{{steps}} steps',
    days_one: '☀ {{count}} day',
    days_other: '☀ {{count}} days',
    remindersAreQuietUntil:
      'Reminders are quiet until tomorrow, except medication',
    remindersAreQuietUntil2: 'Reminders are quiet until tomorrow',
    aDayOffYour: 'A day off. Your streak carried on.',
    aLighterDayBecame:
      'A lighter day became a rest day. Your streak carried on.',
    setAutomatically: 'Set automatically',
  },
  todayTips: {
    restDaysKeepYour: 'Rest days keep your streak.',
    youGetAWeek: 'You get {{restDays}} a week, and they still earn waypoints.',
    settingsAreHere: 'Settings are here.',
    changeYourGoalsWhat:
      'Change your goals, what you track, your reminders and your account, any time.',
    todayIsHome: 'Today is home.',
    yourStepsWhatsLeft:
      "Your steps, what's left to do and what you've done today.",
    foodIsYourLog: 'Food is your log.',
    addMealsAndSnacks: "Add meals and snacks, and see the day's nutrition.",
    trendsShowsPatterns: 'Trends shows patterns.',
    whateverYouAreTracking:
      'Whatever you are tracking, trends show your progress over weeks and months.',
    journeyIsYourMigration: 'Journey is your migration.',
    waypointsFlyYourTern:
      'Waypoints fly your tern along the real Arctic tern route, one stop at a time.',
    waypointsAreForShowing: 'Waypoints are for showing up.',
    youEarnThemFor:
      'You earn them for logging, moving, resting and hitting your goals. See what each is worth on Journey.',
    tapADayTo: 'Tap a day to look back.',
    yesterdayCanStillBe: 'Yesterday can still be filled in.',
  },
  restDay: {
    restDay: 'Rest day',
    stepsWaypoints: '{{steps}} steps · +{{waypoints}} waypoints',
    ternsSpendHoursResting:
      "Terns spend hours resting between flights — digesting, preening, waiting out weather. It's a documented part of migration, not a gap in it. Your streak carries through.",
  },
  streakRules: {
    hitYourStepGoal: 'Hit your step goal or movement goal to add a day.',
    hitYourStepGoal2: 'Hit your step goal to add a day.',
    restDaysKeepYour: "Rest days keep your streak going, but don't add to it.",
    missADayAnd:
      "Miss a day and your streak starts over, unless you have a freeze. Today isn't missed until it's over.",
    earnOneForEvery:
      'Earn one for every {{every}} days in a row you hit your goal.',
    holdUpToAt: 'Hold up to {{max}} at a time.',
    missADayAnd2:
      'Miss a day and one is used automatically, so your streak carries on.',
    restDaysDontUse: "Rest days don't use one.",
  },
  streak: {
    yourStreak: 'Your streak',
    days_one: '☀ {{count}} day',
    days_other: '☀ {{count}} days',
    notStartedYet: 'Not started yet',
    ofFreezes: '❄ {{freezes}} of {{max}} freezes',
    streak: '☀ Streak',
    freezes: '❄ Freezes',
  },
};
