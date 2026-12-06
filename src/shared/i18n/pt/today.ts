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
    addMoreOrChange: 'Adicionar mais ou mudar um',
    movementGoalReached: 'Meta de movimento atingida',
    stepGoalReached: 'Meta de passos atingida',
    steps: '{{steps}} passos',
  },
  gettingStarted: {
    connect: 'Conectar {{healthAppName}}',
    setYourStepGoal: 'Definir sua meta de passos',
    reviewReminders: 'Revisar lembretes',
    gettingStarted: 'Primeiros passos',
    ofDone: '· {{done}} de {{total}} feitos',
    hideGettingStarted: 'Ocultar primeiros passos',
  },
  leftToDoList: {
    leftToDo: 'Falta fazer',
    leftFromYesterday: 'Ficou de ontem',
    checkIn: 'Registrar humor',
    howAreYourMood: 'Como estão seu humor e seu estresse hoje?',
    howWereYourMood: 'Como estavam seu humor e seu estresse ontem?',
    take: 'Tomar {{name}}',
    due: 'Às {{minutes}}',
    markDueTaken: 'Marcar a dose de {{name}} das {{minutes}} como tomada',
    markTaken: 'Tomei',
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
      'Leitura de passos desligada; ou faça {{movementGoal}} min de movimento para ter um dia de meta ›',
    connectStepsOrMove:
      'Conecte os passos, ou faça {{movementGoal}} min de movimento para ter um dia de meta ›',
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
    aStreakFreezeCovered: 'Um protetor de sequência cobriu este dia',
    goalReachedSteps: 'Meta atingida · {{stepGoal}} passos',
    toGo: 'Faltam {{remaining}}',
    ofSteps: 'de {{stepGoal}} passos',
    logMovement: 'Registrar movimento',
    moreMovement: '+ Mais movimento',
    logMovement2: '+ Registrar movimento',
  },
  targetSuggestionCard: {
    yourCalorieTarget: 'Sua meta de calorias',
    yourTargetCouldBe:
      'Sua meta poderia ser {{suggestion}} (hoje é {{calorieTarget}})',
    youveBeenUsingAbout:
      'Você tem usado cerca de {{kcal}} por dia, pelo que registrou e pela tendência do seu peso.',
    use: 'Usar {{suggestion}}',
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
    restDaySetAutomatically: 'dia de descanso, definido automaticamente',
    coveredByAStreak: 'coberto por um protetor de sequência',
    goalReachedByMovement: 'meta atingida com movimento',
    goalReached: 'meta atingida',
    ofSteps: '{{steps}} de {{goal}} passos',
    ofMinutesMoved:
      '{{steps}}, {{minutes}} de {{movementGoalMinutes}} minutos de movimento',
  },
  weekStrip: {
    undoYesterdaysRestDay: 'Desfazer o dia de descanso de ontem?',
    youReachedYourGoal:
      'Você atingiu sua meta mesmo assim, então o dia continua contando, e o dia de descanso usado fica livre de novo.',
    yesterdayBecomesAMissed:
      'Ontem vira um dia perdido, o que pode encerrar sua sequência. Ele não poderá virar dia de descanso de novo.',
    previousWeek: 'Semana anterior',
    nextWeek: 'Próxima semana',
    undoYesterdaysRestDay2: 'Desfazer o dia de descanso de ontem',
    backToToday: 'Voltar para hoje',
    undoTodaysRestDay: 'Desfazer o dia de descanso de hoje',
    takeTodayAsA:
      'Tornar hoje um dia de descanso · restam {{restLeft}} nesta semana',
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
      'Lembretes silenciados até amanhã, exceto os de medicação',
    remindersAreQuietUntil2: 'Lembretes silenciados até amanhã',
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
      'Mude suas metas, o que você acompanha, seus lembretes e sua conta quando quiser.',
    todayIsHome: 'Hoje é sua base.',
    yourStepsWhatsLeft:
      'Seus passos, o que falta fazer e o que você já fez hoje.',
    foodIsYourLog: 'Em Comida ficam seus registros.',
    addMealsAndSnacks: 'Adicione refeições e lanches e veja a nutrição do dia.',
    trendsShowsPatterns: 'Tendências mostra padrões.',
    whateverYouAreTracking:
      'O que quer que você acompanhe, as tendências mostram seu progresso ao longo de semanas e meses.',
    journeyIsYourMigration: 'Jornada é sua migração.',
    waypointsFlyYourTern:
      'Os pontos de rota levam seu trinta-réis pela rota real do trinta-réis-do-ártico, uma parada de cada vez.',
    waypointsAreForShowing: 'Pontos de rota vêm de marcar presença.',
    youEarnThemFor:
      'Você os ganha ao registrar, se movimentar, descansar e atingir suas metas. Veja quanto vale cada um em Jornada.',
    tapADayTo: 'Toque em um dia para rever.',
    yesterdayCanStillBe: 'Ontem ainda pode ser preenchido.',
  },
  restDay: {
    restDay: 'Dia de descanso',
    stepsWaypoints: '{{steps}} passos · +{{waypoints}} pontos de rota',
    ternsSpendHoursResting:
      'Os trinta-réis passam horas descansando entre os voos — digerindo, ajeitando as penas, esperando o tempo melhorar. É uma parte documentada da migração, não uma lacuna nela. Sua sequência continua.',
  },
  streakRules: {
    hitYourStepGoal:
      'Atinja sua meta de passos ou de movimento para somar um dia.',
    hitYourStepGoal2: 'Atinja sua meta de passos para somar um dia.',
    restDaysKeepYour:
      'Dias de descanso mantêm sua sequência, mas não a aumentam.',
    missADayAnd:
      'Se você perder um dia, sua sequência recomeça, a menos que você tenha um protetor. Hoje só conta como perdido quando acabar.',
    earnOneForEvery:
      'Você ganha um a cada {{every}} dias seguidos em que atinge sua meta.',
    holdUpToAt: 'Você pode guardar até {{max}} por vez.',
    missADayAnd2:
      'Se você perder um dia, um protetor é usado automaticamente, e sua sequência continua.',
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
