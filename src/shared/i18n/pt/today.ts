import type { today as en } from '../en/today';
import type { Messages } from '../messages';

export const today: Messages<typeof en> = {
  dayNoteCard: {
    notes: 'Notas',
    note: 'Nota',
    addANote: 'Adicionar uma nota',
    howIsYourBody: 'Como está seu corpo hoje?',
    howWasYourBody: 'Como estava seu corpo ontem?',
  },
  doneList: {
    slept: 'Dormiu {{length}}',
    sleptBrief: 'dormiu {{length}}',
    lastNight: 'Última noite: {{word}}',
    lastNightBrief: 'avaliou a noite',
    fromHealth: '{{times}} · {{healthApp}}',
    rateTheNight: 'Avalie a noite',
    nothingLoggedThisDay: 'Nada registrado neste dia.',
    todaySoFar: 'Hoje até agora',
    mealsLogged: 'Refeições registradas',
    cal: ' · {{calories}} kcal',
    weighedIn: 'Pesagem feita',
    skippedWeighIn: 'Pesagem pulada',
    moodCheckIn: 'Registro de humor',
    moodStress:
      'Humor {{mood}} · {{scoreWord}} · Estresse {{stress}} · {{scoreWord2}}',
    took: 'Tomou {{name}}',
    water: 'Água',
    of: '{{volume}} de {{volume2}}',
    moved: 'Movimento: {{movementSummary}}',
    includesWorkoutsFrom: 'Inclui treinos de {{healthAppName}}',
    addMoreOrChange: 'Adicionar mais ou editar',
    movementGoalReached: 'Meta de movimento atingida',
    stepGoalReached: 'Meta de passos atingida',
    steps: '{{steps}} passos',
    mealsBrief_one: 'registrou {{count}} refeição',
    mealsBrief_other: 'registrou {{count}} refeições',
    mealsSkippedBrief: 'pulou refeições',
    weighedInBrief: 'pesou {{weight}}',
    skippedWeighInBrief: 'pulou a pesagem',
    checkInBrief: 'registrou o humor',
    tookBrief: 'tomou {{name}}',
    waterBrief: 'bebeu {{volume}}',
    movedBrief: 'movimento: {{movementSummary}}',
    movementGoalBrief: 'atingiu a meta de movimento',
    stepGoalBrief: 'atingiu a meta de passos',
    foldSummary_one: '{{named}}, +{{count}} mais',
    foldSummary_other: '{{named}}, +{{count}} mais',
    foldLabel: '{{heading}}: {{items}}',
    showLess: 'Mostrar menos',
  },
  gettingStarted: {
    connect: 'Conectar {{healthAppName}}',
    install: 'Instalar {{healthAppName}}',
    update: 'Atualizar {{healthAppName}}',
    setYourStepGoal: 'Definir a meta de passos',
    reviewReminders: 'Revisar lembretes',
    gettingStarted: 'Primeiros passos',
    ofDone: '· {{done}} de {{total}} feitos',
    hideGettingStarted: 'Ocultar primeiros passos',
  },
  leftToDoList: {
    logLastNight: 'Registrar o sono da última noite',
    logThatNight: 'Registrar o sono daquela noite',
    lastNightsSleep: 'O sono da última noite',
    waitingFor: 'Aguardando o app {{healthApp}} · Registre você',
    bedWakeRating: 'Hora de deitar, de acordar e como foi',
    leftToDo: 'Falta fazer',
    leftFromYesterday: 'Ficou de ontem',
    checkIn: 'Registrar humor',
    howAreYourMood: 'Como estão seu humor e seu estresse hoje?',
    howWereYourMood: 'Como estavam seu humor e seu estresse ontem?',
    take: 'Tomar {{name}}',
    due: 'Às {{minutes}}',
    markDueTaken: 'Marcar a dose de {{name}} das {{minutes}} como tomada',
    markTaken: 'Tomei',
    taken: 'Tomada',
    logWeight: 'Registrar peso',
    last: 'Último: {{weight}}, {{loggedAt}}',
    noWeightLoggedYet: 'Nenhum peso registrado ainda',
  },
  restDayHero: {
    restDay: 'Dia de descanso',
    yourStreakIsSafe:
      'Sua sequência está garantida. Hoje você não precisa fazer nada.',
    restDaySettings: 'Ajustes do dia de descanso',
  },
  frozenDayHero: {
    frozenDay: 'Dia congelado',
    lighterDay:
      'Um dia mais leve usou um protetor de sequência. Sua sequência continuou.',
    stillEditable: 'Ainda dá tempo',
  },
  unwellDay: {
    marked: 'Marcado como indisposição',
    markedTomorrow: 'Amanhã marcado como indisposição',
  },
  unwellDayHero: {
    unwell: 'Indisposição',
    yourStreakIsSafe: 'Sua sequência está garantida.',
    yourStreakWasHeld: 'Sua sequência foi mantida.',
    markTomorrowToo: 'Marcar amanhã também',
  },
  unwellLink: {
    unwellToday: 'Indisposição hoje?',
    markThisDay: 'Marcar este dia como indisposição',
  },
  dayOptions: {
    restOrUnwellToday: 'Descanso ou indisposição hoje?',
    unwellInstead: 'Indisposição em vez de descanso?',
    today: 'Hoje',
    restLeft_one: 'Resta {{count}} esta semana. Mantém sua sequência.',
    restLeft_other: 'Restam {{count}} esta semana. Mantém sua sequência.',
    unwellSub: 'Sem limite. Mantém sua sequência.',
    remindersNote: 'Os lembretes ficam em silêncio, exceto os de medicação.',
  },
  restDayLists: {
    logSomething: 'Registrar algo',
  },
  greeting: {
    hello: 'Olá',
    morning: 'Bom dia',
    afternoon: 'Boa tarde',
    evening: 'Boa noite',
  },
  noStepsLine: {
    readingStepsIsOff: 'A leitura de passos está desligada ›',
    readingStepsIsOffOrMove:
      'Leitura de passos desligada, mas {{movementGoal}} min de movimento já valem um dia de meta ›',
    connectStepsOrMove:
      'Conecte os passos ou faça {{movementGoal}} min de movimento para um dia de meta ›',
    connectStepsToStart: 'Conecte os passos para começar uma sequência ›',
    minOfMovementMakes:
      '{{movementGoal}} min de movimento valem um dia de meta',
    stepsCantBeRead: 'Não dá para ler os passos neste celular',
  },
  stepsHero: {
    yesterday: 'Ontem',
    dayStreak_one: 'Sequência de {{count}} dia',
    dayStreak_other: 'Sequência de {{count}} dias',
    explainsStreaksAndFreezes: 'Explica sequências e protetores',
    days_one: '☀ {{count}} dia',
    days_other: '☀ {{count}} dias',
    streakFreezes_one: '{{count}} protetor de sequência',
    streakFreezes_other: '{{count}} protetores de sequência',
    goalReached: 'Meta atingida · {{movementSummary}}',
    restDay: 'Dia de descanso',
    unwellDay: 'Dia de indisposição',
    easingGoal:
      'Meta de passos de hoje: {{goal}}, subindo para {{full}} até {{day}}',
    goalReachedSteps: 'Meta atingida · {{stepGoal}} passos',
    toGo: 'Faltam {{remaining}}',
    ofSteps: 'de {{stepGoal}} passos',
    logMovement: 'Registrar movimento',
    moreMovement: '+ Mais movimento',
    logMovement2: '+ Registrar movimento',
  },
  estimateReadyCard: {
    turnOnSuggestions: 'Ativar sugestões de meta',
    ternCanNowEstimate: 'O Tern já pode estimar seu gasto de energia',
    comesWithTernPlus: 'Com o seu próprio registro, com o Tern Plus',
  },
  targetSuggestionCard: {
    yourCalorieTarget: 'Sua meta de calorias',
    yourTargetCouldBe:
      'Sua meta pode ser {{suggestion}} (atual: {{calorieTarget}})',
    whyYoureSeeingThis:
      'Você está vendo isto porque a meta adaptativa está ativada. Pelo que você registrou e pela tendência do peso nos últimos {{windowDays}} dias, você gasta cerca de {{kcal}} por dia.',
    onlyASuggestion:
      'É só uma sugestão, e nunca muda mais de 100 por semana. Nada muda a menos que você toque em Usar.',
    use: 'Usar {{suggestion}}',
    turnOff: 'Desativar sugestões',
    turnBackOnIn: 'Você pode reativá-las em Ajustes, em Metas.',
  },
  todayHeader: {
    waypoints: '{{shownWaypoints}} pontos de rota',
    showsYourWaypointsAnd: 'Mostra seus pontos de rota e sua sequência',
  },
  waterTodoRow: {
    water: 'Água',
    of: '{{volume}} de {{volume2}}',
    addOfWater: 'Adicionar {{volume}} de água',
  },
  dayRingLabel: {
    today: 'Hoje, {{longDate}}',
    notYet: 'ainda não',
    restDayGoalReached: 'dia de descanso, meta atingida',
    restDay: 'dia de descanso',
    unwellDayGoalReached: 'dia de indisposição, meta atingida',
    unwellDay: 'dia de indisposição',
    restDaySetAutomatically: 'dia de descanso, definido automaticamente',
    coveredByAStreak: 'coberto por um protetor de sequência',
    goalReachedByMovement: 'meta atingida com movimento',
    goalReached: 'meta atingida',
    ofSteps: '{{steps}} de {{goal}} passos',
    ofMinutesMoved:
      '{{steps}}, {{minutes}} de {{movementGoalMinutes}} minutos de movimento',
  },
  weekStrip: {
    shortNight_one: 'Noite curta. Tirar um dia de descanso? · resta {{count}}',
    shortNight_other:
      'Noite curta. Tirar um dia de descanso? · restam {{count}}',
    undoYesterdaysRestDay: 'Desfazer o dia de descanso de ontem?',
    youReachedYourGoal:
      'Você atingiu a meta mesmo assim, então o dia continua valendo, e o dia de descanso usado fica livre de novo.',
    yesterdayBecomesAMissed:
      'Ontem vira um dia perdido, o que pode encerrar sua sequência. Depois não dá para transformá-lo em dia de descanso de novo.',
    previousWeek: 'Semana anterior',
    nextWeek: 'Próxima semana',
    undoYesterdaysRestDay2: 'Desfazer o dia de descanso de ontem',
    backToToday: 'Voltar para hoje',
    undoTodaysRestDay: 'Desfazer o dia de descanso de hoje',
    undoTodaysUnwellDay: 'Desfazer o dia de indisposição de hoje',
    undoThisUnwellDay: 'Desfazer este dia de indisposição',
    undoThisUnwellDay2: 'Desfazer este dia de indisposição?',
    youReachedYourGoalUnwell:
      'Você atingiu sua meta mesmo assim, então o dia continua valendo.',
    thisDayBecomesAMissed:
      'Este dia passa a ser um dia perdido, o que pode encerrar sua sequência.',
    thisWeeksRestDays:
      'Os dias de descanso desta semana já foram usados · mais na segunda',
  },
  useDayItems: {
    no: 'sem {{meal}}',
  },
  leftToDo: {
    log: 'Registrar {{meal}}',
    ofMealsLogged: '{{covered}} de {{meals}} refeições registradas',
    noMealsLoggedYet: 'Nenhuma refeição registrada ainda',
  },
  restDetail: {
    steps: '{{steps}} passos',
    days_one: '☀ {{count}} dia',
    days_other: '☀ {{count}} dias',
    remindersAreQuietUntil:
      'Lembretes em silêncio até amanhã, exceto os de medicação',
    remindersAreQuietUntil2: 'Lembretes em silêncio até amanhã',
    aDayOffYour: 'Um dia de folga. Sua sequência continuou.',
    aLighterDayBecame:
      'Um dia mais leve virou dia de descanso. Sua sequência continuou.',
    setAutomatically: 'Definido automaticamente',
  },
  todayTips: {
    restDaysKeepYour: 'Dias de descanso mantêm sua sequência.',
    youGetAWeek:
      'Você tem {{restDays}} por semana, e eles também rendem pontos de rota.',
    settingsAreHere: 'Os ajustes ficam aqui.',
    changeYourGoalsWhat:
      'Mude suas metas, o que você acompanha, os lembretes e a conta quando quiser.',
    todayIsHome: 'Tudo começa em Hoje.',
    yourStepsWhatsLeft:
      'Seus passos, o que falta fazer e o que você já fez hoje.',
    foodIsYourLog: 'Comida é o seu diário.',
    addMealsAndSnacks: 'Adicione refeições e lanches e veja a nutrição do dia.',
    trendsShowsPatterns: 'Tendências mostra padrões.',
    whateverYouAreTracking:
      'Veja seu progresso em tudo o que você acompanha, ao longo de semanas e meses.',
    journeyIsYourMigration: 'Jornada é a sua migração.',
    waypointsFlyYourTern:
      'Cada ponto de rota leva sua andorinha-do-mar mais longe na rota real de migração, uma parada por vez.',
    waypointsAreForShowing: 'Marcar presença rende pontos de rota.',
    youEarnThemFor:
      'Você ganha pontos ao registrar, se movimentar, descansar e bater suas metas. Veja quanto vale cada um em Jornada.',
    tapADayTo: 'Toque em um dia para ver como foi.',
    yesterdayCanStillBe: 'Ainda dá para preencher ontem.',
  },
  restDay: {
    restDay: 'Dia de descanso',
    stepsWaypoints: '{{steps}} passos · +{{waypoints}} pontos de rota',
    ternsSpendHoursResting:
      'As andorinhas-do-mar passam horas descansando entre um voo e outro — fazendo a digestão, arrumando as penas, esperando o tempo melhorar. Isso faz parte da migração, e está bem documentado; não é uma falha no caminho. Sua sequência continua.',
  },
  streakRules: {
    hitYourStepGoal:
      'Atinja sua meta de passos ou de movimento para somar um dia.',
    hitYourStepGoal2: 'Atinja sua meta de passos para somar um dia.',
    restDaysKeepYour:
      'Dias de descanso mantêm sua sequência, mas não a aumentam.',
    missADayAnd:
      'Se perder um dia, sua sequência recomeça, a não ser que você tenha um protetor. Hoje só conta como perdido depois que acabar.',
    earnOneForEvery:
      'Você ganha um a cada {{every}} dias seguidos batendo a meta.',
    holdUpToAt: 'Dá para guardar até {{max}} de cada vez.',
    missADayAnd2:
      'Se perder um dia, um protetor é usado automaticamente e sua sequência continua.',
    restDaysDontUse: 'Dias de descanso não gastam protetor.',
  },
  streak: {
    yourStreak: 'Sua sequência',
    days_one: '☀ {{count}} dia',
    days_other: '☀ {{count}} dias',
    notStartedYet: 'Ainda não começou',
    ofFreezes: '❄ {{freezes}} de {{max}} protetores',
    streak: '☀ Sequência',
    freezes: '❄ Protetores',
  },
};
