import type { today as en } from '../en/today';
import type { Messages } from '../messages';

export const today: Messages<typeof en> = {
  dayNoteCard: {
    notes: 'Notas',
    note: 'Nota',
    addANote: 'Agregar una nota',
    howIsYourBody: '¿Cómo se siente tu cuerpo hoy?',
    howWasYourBody: '¿Cómo se sintió tu cuerpo ayer?',
  },
  doneList: {
    slept: 'Dormiste {{length}}',
    sleptBrief: 'dormiste {{length}}',
    lastNight: 'Anoche: {{word}}',
    lastNightBrief: 'calificaste la noche',
    fromHealth: '{{times}} · {{healthApp}}',
    rateTheNight: 'Califica la noche',
    nothingLoggedThisDay: 'No hay nada registrado este día.',
    todaySoFar: 'Así va tu día',
    mealsLogged: 'Comidas registradas',
    cal: ' · {{calories}} cal',
    weighedIn: 'Pesaje registrado',
    skippedWeighIn: 'Pesaje omitido',
    moodCheckIn: 'Registro de ánimo',
    moodStress:
      'Ánimo {{mood}} · {{scoreWord}} · Estrés {{stress}} · {{scoreWord2}}',
    took: 'Tomaste {{name}}',
    water: 'Agua',
    of: '{{volume}} de {{volume2}}',
    moved: 'Movimiento: {{movementSummary}}',
    includesWorkoutsFrom: 'Incluye entrenamientos de {{healthAppName}}',
    addMoreOrChange: 'Agrega más o cambia uno',
    movementGoalReached: 'Meta de movimiento alcanzada',
    stepGoalReached: 'Meta de pasos alcanzada',
    steps: '{{steps}} pasos',
    mealsBrief_one: 'registraste {{count}} comida',
    mealsBrief_other: 'registraste {{count}} comidas',
    mealsSkippedBrief: 'omitiste comidas',
    weighedInBrief: 'te pesaste: {{weight}}',
    skippedWeighInBrief: 'omitiste el pesaje',
    checkInBrief: 'registraste tu ánimo',
    tookBrief: 'tomaste {{name}}',
    waterBrief: 'bebiste {{volume}}',
    movedBrief: 'te moviste: {{movementSummary}}',
    movementGoalBrief: 'alcanzaste la meta de movimiento',
    stepGoalBrief: 'alcanzaste la meta de pasos',
    foldSummary_one: '{{named}}, +{{count}} más',
    foldSummary_other: '{{named}}, +{{count}} más',
    foldLabel: '{{heading}}: {{items}}',
    showLess: 'Mostrar menos',
  },
  gettingStarted: {
    connect: 'Conecta {{healthAppName}}',
    install: 'Instala {{healthAppName}}',
    update: 'Actualiza {{healthAppName}}',
    setYourStepGoal: 'Define tu meta de pasos',
    reviewReminders: 'Revisa los recordatorios',
    gettingStarted: 'Primeros pasos',
    ofDone: '· {{done}} de {{total}} listos',
    hideGettingStarted: 'Ocultar primeros pasos',
  },
  leftToDoList: {
    logLastNight: 'Registra cómo dormiste anoche',
    logThatNight: 'Registra cómo dormiste esa noche',
    lastNightsSleep: 'El sueño de anoche',
    waitingFor: 'Esperando a {{healthApp}} · Regístralo tú',
    bedWakeRating: 'Hora de dormir, de despertar y cómo fue',
    leftToDo: 'Por hacer',
    leftFromYesterday: 'Pendiente de ayer',
    checkIn: 'Registrar ánimo',
    howAreYourMood: '¿Cómo están tu ánimo y tu estrés hoy?',
    howWereYourMood: '¿Cómo estuvieron tu ánimo y tu estrés ayer?',
    take: 'Tomar {{name}}',
    due: 'A las {{minutes}}',
    markDueTaken: 'Marcar como tomada la dosis de {{name}} de las {{minutes}}',
    markTaken: 'Marcar dosis como tomada',
    taken: 'Tomada',
    logWeight: 'Registrar peso',
    last: 'Último: {{weight}}, {{loggedAt}}',
    noWeightLoggedYet: 'Aún no hay peso registrado',
  },
  restDayHero: {
    restDay: 'Día de descanso',
    yourStreakIsSafe: 'Tu racha está a salvo. Hoy no tienes nada pendiente.',
    restDaySettings: 'Ajustes de días de descanso',
  },
  frozenDayHero: {
    frozenDay: 'Día congelado',
    lighterDay:
      'Un día más tranquilo usó un protector de racha. Tu racha sigue.',
    stillEditable: 'Aún hay tiempo',
  },
  unwellDay: {
    marked: 'Marcado como malestar',
    markedTomorrow: 'Mañana marcado como malestar',
  },
  unwellDayHero: {
    unwell: 'Malestar',
    yourStreakIsSafe: 'Tu racha está a salvo.',
    yourStreakWasHeld: 'Tu racha se mantuvo.',
    markTomorrowToo: 'Marcar también mañana',
  },
  unwellLink: {
    unwellToday: '¿Malestar hoy?',
    markThisDay: 'Marcar este día como malestar',
  },
  dayOptions: {
    restOrUnwellToday: '¿Descanso o malestar hoy?',
    unwellInstead: '¿Malestar en vez de descanso?',
    today: 'Hoy',
    restLeft_one: 'Te queda {{count}} esta semana. Mantiene tu racha.',
    restLeft_other: 'Te quedan {{count}} esta semana. Mantiene tu racha.',
    unwellSub: 'Sin límite. Mantiene tu racha.',
    remindersNote: 'Los recordatorios se silencian, salvo los de medicación.',
  },
  restDayLists: {
    logSomething: 'Registrar algo',
  },
  greeting: {
    hello: 'Hola',
    morning: 'Buenos días',
    afternoon: 'Buenas tardes',
    evening: 'Buenas noches',
  },
  noStepsLine: {
    readingStepsIsOff: 'La lectura de pasos está desactivada ›',
    readingStepsIsOffOrMove:
      'Lectura de pasos desactivada; con {{movementGoal}} min de movimiento logras un día de meta ›',
    connectStepsOrMove:
      'Conecta los pasos o muévete {{movementGoal}} min para lograr un día de meta ›',
    connectStepsToStart: 'Conecta los pasos para empezar una racha ›',
    minOfMovementMakes:
      'Con {{movementGoal}} min de movimiento logras un día de meta',
    stepsCantBeRead: 'No se pueden leer los pasos en este teléfono',
  },
  stepsHero: {
    yesterday: 'Ayer',
    dayStreak_one: 'Racha de {{count}} día',
    dayStreak_other: 'Racha de {{count}} días',
    explainsStreaksAndFreezes: 'Explica las rachas y los protectores',
    days_one: '☀ {{count}} día',
    days_other: '☀ {{count}} días',
    streakFreezes_one: '{{count}} protector de racha',
    streakFreezes_other: '{{count}} protectores de racha',
    goalReached: 'Meta alcanzada · {{movementSummary}}',
    restDay: 'Día de descanso',
    unwellDay: 'Día de malestar',
    easingGoal:
      'Meta de pasos de hoy: {{goal}}, subiendo a {{full}} para el {{day}}',
    goalReachedSteps: 'Meta alcanzada · {{stepGoal}} pasos',
    toGo: 'Faltan {{remaining}}',
    ofSteps: 'de {{stepGoal}} pasos',
    logMovement: 'Registrar movimiento',
    moreMovement: '+ Más movimiento',
    logMovement2: '+ Registrar movimiento',
  },
  estimateReadyCard: {
    turnOnSuggestions: 'Activar sugerencias de meta',
    ternCanNowEstimate: 'Tern ya puede estimar tu gasto de energía',
    comesWithTernPlus: 'Con tu propio registro, con Tern Plus',
  },
  targetSuggestionCard: {
    yourCalorieTarget: 'Tu meta de calorías',
    yourTargetCouldBe:
      'Tu meta podría ser {{suggestion}} (ahora es {{calorieTarget}})',
    whyYoureSeeingThis:
      'Ves esto porque la meta adaptable está activada. Según lo que registraste y la tendencia de tu peso en los últimos {{windowDays}} días, gastas unas {{kcal}} al día.',
    onlyASuggestion:
      'Es solo una sugerencia, y nunca cambia más de 100 por semana. Nada cambia a menos que toques Usar.',
    use: 'Usar {{suggestion}}',
    turnOff: 'Desactivar sugerencias',
    turnBackOnIn: 'Puedes volver a activarlas en Ajustes, en Metas.',
  },
  todayHeader: {
    waypoints: '{{shownWaypoints}} puntos de ruta',
    showsYourWaypointsAnd: 'Muestra tus puntos de ruta y tu racha',
  },
  waterTodoRow: {
    water: 'Agua',
    of: '{{volume}} de {{volume2}}',
    addOfWater: 'Agregar {{volume}} de agua',
  },
  dayRingLabel: {
    today: 'Hoy, {{longDate}}',
    notYet: 'todavía no',
    restDayGoalReached: 'día de descanso, meta alcanzada',
    restDay: 'día de descanso',
    unwellDayGoalReached: 'día de malestar, meta alcanzada',
    unwellDay: 'día de malestar',
    restDaySetAutomatically: 'día de descanso, activado automáticamente',
    coveredByAStreak: 'cubierto por un protector de racha',
    goalReachedByMovement: 'meta alcanzada con movimiento',
    goalReached: 'meta alcanzada',
    ofSteps: '{{steps}} de {{goal}} pasos',
    ofMinutesMoved:
      '{{steps}}, {{minutes}} de {{movementGoalMinutes}} minutos de movimiento',
  },
  weekStrip: {
    shortNight_one: 'Noche corta. ¿Tomas un día de descanso? · queda {{count}}',
    shortNight_other:
      'Noche corta. ¿Tomas un día de descanso? · quedan {{count}}',
    undoYesterdaysRestDay: '¿Deshacer el día de descanso de ayer?',
    youReachedYourGoal:
      'Alcanzaste tu meta de todos modos, así que el día sigue contando y el día de descanso que usó vuelve a estar disponible.',
    yesterdayBecomesAMissed:
      'Ayer pasa a ser un día sin meta, lo que puede cortar tu racha. No se puede volver a tomar como día de descanso.',
    previousWeek: 'Semana anterior',
    nextWeek: 'Semana siguiente',
    undoYesterdaysRestDay2: 'Deshacer el día de descanso de ayer',
    backToToday: 'Volver a hoy',
    undoTodaysRestDay: 'Deshacer el día de descanso de hoy',
    undoTodaysUnwellDay: 'Deshacer el día de malestar de hoy',
    undoThisUnwellDay: 'Deshacer este día de malestar',
    undoThisUnwellDay2: '¿Deshacer este día de malestar?',
    youReachedYourGoalUnwell:
      'Alcanzaste tu meta de todos modos, así que el día sigue contando.',
    thisDayBecomesAMissed:
      'Este día pasa a ser un día perdido, lo que puede terminar tu racha.',
    thisWeeksRestDays:
      'Ya usaste los días de descanso de esta semana · hay más el lunes',
  },
  useDayItems: {
    no: 'sin {{meal}}',
  },
  leftToDo: {
    log: 'Registrar {{meal}}',
    ofMealsLogged: '{{covered}} de {{meals}} comidas registradas',
    noMealsLoggedYet: 'Aún no hay comidas registradas',
  },
  restDetail: {
    steps: '{{steps}} pasos',
    days_one: '☀ {{count}} día',
    days_other: '☀ {{count}} días',
    remindersAreQuietUntil:
      'Los recordatorios están en pausa hasta mañana, salvo los de medicamentos',
    remindersAreQuietUntil2: 'Los recordatorios están en pausa hasta mañana',
    aDayOffYour: 'Un día libre. Tu racha sigue.',
    aLighterDayBecame:
      'Un día más tranquilo se volvió día de descanso. Tu racha sigue.',
    setAutomatically: 'Activado automáticamente',
  },
  todayTips: {
    restDaysKeepYour: 'Los días de descanso mantienen tu racha.',
    youGetAWeek:
      'Tienes {{restDays}} por semana, y también suman puntos de ruta.',
    settingsAreHere: 'Aquí están los ajustes.',
    changeYourGoalsWhat:
      'Cambia tus metas, lo que registras, tus recordatorios y tu cuenta cuando quieras.',
    todayIsHome: 'Hoy es tu punto de partida.',
    yourStepsWhatsLeft:
      'Tus pasos, lo que queda por hacer y lo que ya hiciste hoy.',
    foodIsYourLog: 'En Comida llevas tu registro.',
    addMealsAndSnacks:
      'Agrega comidas y snacks, y mira los nutrientes del día.',
    trendsShowsPatterns: 'En Tendencias ves patrones.',
    whateverYouAreTracking:
      'Registres lo que registres, ahí ves cómo avanzas a lo largo de semanas y meses.',
    journeyIsYourMigration: 'Viaje es tu migración.',
    waypointsFlyYourTern:
      'Los puntos de ruta llevan a tu charrán por la ruta real del charrán ártico, una parada a la vez.',
    waypointsAreForShowing: 'Los puntos de ruta premian estar presente.',
    youEarnThemFor:
      'Los ganas por registrar, moverte, descansar y alcanzar tus metas. Mira cuánto vale cada cosa en Viaje.',
    tapADayTo: 'Toca un día para volver a verlo.',
    yesterdayCanStillBe: 'Todavía puedes completar el día de ayer.',
  },
  restDay: {
    restDay: 'Día de descanso',
    stepsWaypoints: '{{steps}} pasos · +{{waypoints}} puntos de ruta',
    ternsSpendHoursResting:
      'Los charranes pasan horas descansando entre vuelos: digieren, se acicalan, esperan a que pase el mal tiempo. Es una parte documentada de la migración, no una pausa en ella. Tu racha sigue.',
  },
  streakRules: {
    hitYourStepGoal:
      'Alcanza tu meta de pasos o de movimiento para sumar un día.',
    hitYourStepGoal2: 'Alcanza tu meta de pasos para sumar un día.',
    restDaysKeepYour:
      'Los días de descanso mantienen tu racha, pero no le suman días.',
    missADayAnd:
      'Si se te pasa un día, tu racha empieza de nuevo, salvo que tengas un protector. Hoy no cuenta como perdido hasta que termine.',
    earnOneForEvery:
      'Ganas uno por cada {{every}} días seguidos en que alcanzas tu meta.',
    holdUpToAt: 'Puedes tener hasta {{max}} a la vez.',
    missADayAnd2:
      'Si se te pasa un día, se usa uno automáticamente y tu racha sigue.',
    restDaysDontUse: 'Los días de descanso no usan ninguno.',
  },
  streak: {
    yourStreak: 'Tu racha',
    days_one: '☀ {{count}} día',
    days_other: '☀ {{count}} días',
    notStartedYet: 'Aún no empieza',
    ofFreezes: '❄ {{freezes}} de {{max}} protectores',
    streak: '☀ Racha',
    freezes: '❄ Protectores',
  },
};
