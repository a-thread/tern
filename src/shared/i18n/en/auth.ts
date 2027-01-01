export const auth = {
  healthConsent: {
    saving: 'Saving…',
    who: 'Who:',
    purlieusLlcTheMaine:
      'Purlieus LLC, the Maine company that makes Tern, is responsible for your data.',
    what: 'What:',
    foodWeighInsWater:
      'food, weigh-ins, water, movement, medication, mood and stress, after-meal check-ins, and notes.',
    where: 'Where:',
    ternsServerSupabaseEncrypted:
      'Tern’s server (Supabase), encrypted. Other accounts can’t see it.',
    why: 'Why:',
    onlyToSyncYour: 'only to sync your log. Never sold, never used for ads.',
    changingYourMind: 'Changing your mind:',
    anyTimeInSettings:
      'any time, in Settings › Account and data. Your log moves back to this phone and is erased from the server.',
    couldntReachTernsServer: "Couldn't reach Tern's server. Please try again.",
    healthDataConsent: 'Health data consent',
    ternPlusKeepsYour:
      'Tern Plus keeps your log on every phone you sign in to. To do that, Tern stores your health data on its server, and needs your consent first.',
    agreeAndSync: 'Agree and sync',
    ifYouChooseNot:
      "If you choose Not now, your log stays on this phone and isn't uploaded. You can turn on sync later in Settings › Account and data.",
  },
  authFlow: {
    checkYourEmailTo: 'Check your email to confirm your account.',
  },
  legalLinks: {
    couldntOpenThePage: "Couldn't open the page.",
    privacyPolicy: 'Privacy Policy',
    termsOfUse: 'Terms of Use',
  },
  createAccount: {
    unableToCreateAccount: 'Unable to create account. Please try again.',
    letsGetStarted: "Let's get started",
    yourAccountKeepsYour: 'Your account keeps your data synced and backed up.',
    signIn: 'Sign in',
    firstName: 'First name',
    enterYourFirstName: 'Enter your first name',
    emailAddress: 'Email address',
    enterAValidEmail: 'Enter a valid email address',
    password: 'Password',
    passwordMustBeAt:
      'Password must be at least {{minPasswordLength}} characters',
    confirmPassword: 'Confirm password',
    passwordsDoNotMatch: 'Passwords do not match',
    inviteCodeOptional: 'Invite code (optional)',
    inviteCodesAreLetters:
      'Invite codes are {{inviteLength}} letters and numbers',
    haveAnInviteCode: 'Have an invite code from a friend?',
    createAccount: 'Create account',
    creatingAccount: 'Creating account…',
    backToSignIn: 'Back to sign in',
  },
  forgotPassword: {
    sending: 'Sending…',
    unableToSendReset: 'Unable to send reset email. Please try again.',
    forgotYourPassword: 'Forgot your password?',
    enterTheEmailAddress:
      "Enter the email address associated with your account and we'll send you instructions for resetting your password.",
    signIn: 'Sign in',
    checkYourEmailFor: 'Check your email for a password reset link.',
    emailAddress: 'Email address',
    enterAValidEmail: 'Enter a valid email address',
    sendResetLink: 'Send reset link',
    backToSignIn: 'Back to sign in',
  },
  login: {
    incorrectEmailOrPassword: 'Incorrect email or password',
    progressAnswersToYour: 'Progress answers to your pace.',
    emailAddress: 'Email address',
    enterAValidEmail: 'Enter a valid email address',
    password: 'Password',
    signIn: 'Sign in',
    signingIn: 'Signing in…',
    forgotPassword: 'Forgot password?',
    createAnAccount: 'Create an account',
  },
  paywall: {
    iAlreadyHaveAn: 'I already have an account',
    alreadySubscribed: 'Already subscribed? Sign in, or restore your purchase.',
    onlineFoodSearch: 'Search packaged foods and USDA by name',
    barcodeFromPhoto: 'Scan a barcode from a photo',
    calorieTargetThatLearns: 'A calorie target that learns from your own log',
    ternariesWithFriends: 'Ternaries: fly one shared bird with friends',
    trackingStaysFree: 'Tracking in Tern is free. Tern Plus adds more.',
    startFreeTrial: 'Start free trial',
    reminderBeforeTrialEnds_one:
      'If notifications are on, Tern reminds you {{count}} day before the free trial ends.',
    reminderBeforeTrialEnds_other:
      'If notifications are on, Tern reminds you {{count}} days before the free trial ends.',
    everythingInPlusWith:
      "Everything in Plus, with a thank-you: a color of your choosing for your tern's trail on Journey.",
    yourLogOnEvery:
      'Your log on every phone you sign in to, kept on Tern’s server',
    ternKeptGoingWith: 'Tern kept going, with no ads and nothing sold',
    foundingPriceKeptWhile: 'Founding price, kept while you stay subscribed',
    couldntReachPleaseTry: "Couldn't reach {{store}}. Please try again.",
    noTernPlusPurchase:
      'No Tern Plus purchase was found on this {{store}} account.',
    ternPlus: 'Tern Plus',
    ternPlusCantBe:
      "Tern Plus can't be bought right now. Please try again later.",
    continue: 'Continue',
    waitingForTheStore: 'Waiting for the store…',
    paidThroughRenewsUntil:
      'Paid through {{store}}. Renews until you cancel in {{store}}. If Plus ever ends, nothing is deleted: Tern keeps working on this phone.',
    restoreAPurchase: 'Restore a purchase',
  },
  resetPassword: {
    updating: 'Updating…',
    unableToUpdatePassword: 'Unable to update password. Please try again.',
    setNewPassword: 'Set new password',
    chooseANewPassword: 'Choose a new password for your account.',
    newPassword: 'New password',
    passwordMustBeAt:
      'Password must be at least {{minPasswordLength}} characters',
    confirmPassword: 'Confirm password',
    passwordsDoNotMatch: 'Passwords do not match',
    updatePassword: 'Update password',
  },
  /** Tern's words for the server's errors, which are English only. */
  serverError: {
    invalidCredentials: 'Incorrect email or password',
    emailNotConfirmed:
      'Confirm your email first. The link is in the email we sent you.',
    accountExists:
      'There’s already an account with this email. Try signing in.',
    weakPassword: 'Choose a stronger password, one that’s harder to guess.',
    samePassword: 'Choose a password different from your current one.',
    emailRejected: 'This email address can’t be used. Check it and try again.',
    tooManyTries: 'Too many tries. Please wait a few minutes and try again.',
    signUpClosed:
      'New accounts can’t be made right now. Please try again later.',
    linkExpired:
      'This link has expired or was already used. Ask for a new one and try again.',
    emailNotSent: 'The email couldn’t be sent. Please try again later.',
    accountBlocked: 'This account can’t sign in right now.',
    noConnection:
      'Couldn’t reach Tern’s server. Check your connection and try again.',
  },
} as const;
