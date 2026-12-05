import type { movement as en } from '../en/movement';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const movement: Messages<typeof en> = {
  minutesRuler: {
    duration: 'Duration',
    minutes: '{{minutes}} minutes',
  },
  stepsRow: {
    steps: 'Steps',
    theOnesYourPhone: 'The ones your phone missed',
    fewerSteps: 'Fewer steps',
    moreSteps: 'More steps',
    stepsTaken: 'Steps taken',
  },
  exerciseDetail: {
    breathingStaysEasyAnd:
      'Breathing stays easy and you could hold a full conversation.',
    breathingPicksUpAnd: 'Breathing picks up, and talking takes some effort.',
    breathingHardAFew:
      "Breathing hard: a few words at a time is all you've got.",
    exercise: 'Exercise',
    exercises: 'Exercises',
    logItBy: 'Log it by',
    duration: 'Duration',
    min: '{{minutes}} min',
    intensity: 'Intensity',
    distance: 'Distance',
    optional: 'Optional',
    lessDistance: 'Less distance',
    moreDistance: 'More distance',
    addedToYourSteps:
      "Added to your steps for the day, for when your phone wasn't with you.",
    alreadyInYourSteps:
      "Already in your steps, so it's logged but doesn't add to a goal day.",
    notSureHowHard: 'Not sure how hard it was?',
    saveChanges: 'Save changes',
  },
  exercises: {
    logMovement: 'Log movement',
    yesterdaysMovement: "Yesterday's movement",
    movement: 'Movement',
    logged: 'Logged',
    min: '{{minutes}} min',
    intensity: '{{effort}} intensity',
    remove: 'Remove {{label}}',
    searchExercises: 'Search exercises',
    exercise: 'Exercise',
    nothingMatchesTryOther: 'Nothing matches "{{trim}}". Try "Other".',
    walkingRunningHikingAnd:
      "Walking, running, hiking and stairs are already in your steps, so they're logged but don't add to a goal day.",
    movementCanBeLogged: 'Movement can be logged for today and yesterday.',
  },
};
