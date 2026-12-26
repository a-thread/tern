import type { domain as en } from '../en/domain';
import type { Messages } from '../messages';

export const domain: Messages<typeof en> = {
  savedMeals: {
    giveTheMealA: 'Dê um nome à refeição.',
    keepTheNameUnder:
      'O nome precisa ter menos de {{maxNameLength}} caracteres.',
    isARecipePick:
      '“{{name}}” é uma receita. Escolha outro nome para salvar estes alimentos como refeição.',
  },
  /** What Android's settings call Tern's notifications. */
  reminders: {
    channel: 'Lembretes',
    trialTitle: 'Seu teste grátis termina em 3 dias',
    trialBody:
      'Depois disso o Tern Plus é cobrado, a menos que você cancele na sua loja de apps.',
  },
  fiber: {
    grams: '{{grams}} g',
    atLeast: '{{grams}} g+',
    unknown: '–',
    amountAtLeast: '{{grams}}+',
  },
  /** A meal inside a sentence: "Log lunch". */
  mealWord: {
    breakfast: 'café da manhã',
    lunch: 'almoço',
    dinner: 'jantar',
    snack: 'lanche',
  },
  activityContext: {
    couldntSaveThatRest:
      'Não foi possível salvar o dia de descanso — tente de novo.',
  },
  barcodeFoodsContext: {
    couldntRememberThatBarcode:
      'Não foi possível guardar esse código de barras.',
  },
  dayNotesContext: {
    couldntRemoveYourNote: 'Não foi possível remover sua nota — tente de novo.',
    couldntSaveYourNote: 'Não foi possível salvar sua nota — tente de novo.',
  },
  unwellDaysContext: {
    couldntSaveThatDay: 'Não foi possível salvar esse dia — tente de novo.',
  },
  foodContext: {
    couldntSaveThatChange:
      'Não foi possível salvar essa mudança — seu registro foi atualizado.',
  },
  macroSplit: {
    balanced: 'Equilibrada',
    steadyEnergyAndFullness: 'Energia e saciedade estáveis',
    higherProtein: 'Mais proteína',
    helpsYouFeelFuller: 'Ajuda a saciedade a durar mais',
    lowerCarb: 'Menos carboidrato',
    steadierMealSatisfaction: 'Satisfação mais constante nas refeições',
  },
  meals: {
    breakfast: 'Café da manhã',
    lunch: 'Almoço',
    dinner: 'Jantar',
    snacks: 'Lanches',
  },
  servings: {
    servings_one: '{{servings}} porção',
    servings_other: '{{servings}} porções',
  },
  tierGroups: {
    whole: 'Natural',
    processed: 'Processado',
    ultraProcessed: 'Ultraprocessado',
    nova: '{{label}}, NOVA {{levels}}',
  },
  mealCheckInsContext: {
    couldntSaveHowThe:
      'Não foi possível salvar como foi a refeição — tente de novo.',
    couldntUndoThatPlease: 'Não foi possível desfazer — tente de novo.',
  },
  mealCheckIn: {
    stillHungry: 'Ainda com fome',
    aLittleHungry: 'Um pouco de fome',
    satisfied: 'Na medida',
    full: 'Barriga cheia',
    tooFull: 'Passou do ponto',
    rough: 'Mal',
    low: 'Para baixo',
    okay: 'Ok',
    good: 'Bem',
    great: 'Muito bem',
    feeling: '{{mealScoreWord}} · se sentindo {{mealScoreWord2}}',
  },
  medicationContext: {
    couldntSaveThatPlease: 'Não foi possível salvar — tente de novo.',
  },
  moodEntry: {
    veryLow: 'Muito baixo',
    low: 'Baixo',
    down: 'Para baixo',
    okay: 'Ok',
    good: 'Bom',
    great: 'Ótimo',
    calm: 'Calma',
    relaxed: 'Tranquilidade',
    mild: 'Leve',
    some: 'Um pouco',
    tense: 'Tensão',
    high: 'Alto',
    veryHigh: 'Muito alto',
  },
  digestion: {
    rough: 'Difícil',
    hardGoing: 'Custou',
    okay: 'Mais ou menos',
    good: 'Bem',
    wentGreat: 'Muito bem',
  },
  digestionContext: {
    couldntSave: 'Não foi possível salvar — tente de novo.',
    couldntRemove: 'Não foi possível remover — tente de novo.',
  },
  sleep: {
    length: '{{hours}} h {{minutes}} min',
    lengthHours: '{{hours}} h',
    lengthMinutes: '{{minutes}} min',
    fromTo: 'das {{from}} às {{to}}',
    restless: 'Noite agitada',
    poor: 'Noite ruim',
    okay: 'Razoável',
    rested: 'Bom descanso',
    wellRested: 'Ótimo descanso',
  },
  sleepContext: {
    couldntSave: 'Não foi possível salvar essa noite — tente de novo.',
    couldntRemove: 'Não foi possível remover essa noite — tente de novo.',
  },
  moodContext: {
    couldntSaveYourCheck:
      'Não foi possível salvar seu registro de humor — tente de novo.',
    couldntUndoThatPlease: 'Não foi possível desfazer — tente de novo.',
  },
  movementEntry: {
    /** "35 min swim" */
    amountKind: '{{amount}} de {{kind}}',
    /** "50 min · swim and walk" */
    amountsKinds: '{{amounts}} · {{kinds}}',
    walking: 'Caminhada',
    running: 'Corrida',
    hiking: 'Trilha',
    biking: 'Ciclismo',
    swimming: 'Natação',
    strengthTraining: 'Musculação',
    cleaning: 'Limpeza',
    shovelingSnow: 'Remoção de neve',
    gardening: 'Jardinagem',
    dancing: 'Dança',
    rowing: 'Remo',
    kayaking: 'Caiaque',
    elliptical: 'Elíptico',
    hiit: 'HIIT',
    circuitTraining: 'Treino em circuito',
    yoga: 'Ioga',
    pilates: 'Pilates',
    stretching: 'Alongamento',
    physicalTherapy: 'Fisioterapia',
    aerobics: 'Aeróbica',
    boxing: 'Boxe',
    martialArts: 'Artes marciais',
    basketball: 'Basquete',
    soccer: 'Futebol',
    tennis: 'Tênis',
    pickleball: 'Pickleball',
    volleyball: 'Vôlei',
    golf: 'Golfe',
    climbing: 'Escalada',
    skiing: 'Esqui',
    skating: 'Patinação',
    other: 'Outro',
    time: 'Tempo',
    steps: 'Passos',
    steps2: '{{n}} passos',
    low: 'Baixa',
    medium: 'Média',
    high: 'Alta',
    min: '{{total}} min',
  },
  movementContext: {
    couldntSaveThatMovement:
      'Não foi possível salvar esse movimento — tente de novo.',
    couldntSaveThatChange:
      'Não foi possível salvar essa mudança — tente de novo.',
    couldntRemoveThatPlease: 'Não foi possível remover — tente de novo.',
  },
  mealDraft: {
    addAtLeastOne: 'Adicione pelo menos um alimento.',
    youAlreadyHaveA: 'Você já tem uma refeição chamada “{{name}}”.',
  },
  savedMealsContext: {
    couldntSaveThatMeal:
      'Não foi possível salvar essa refeição — sua lista foi atualizada.',
    addSomeFoodsTo: 'Primeiro, adicione alguns alimentos a esta refeição.',
    youAlreadyHaveA:
      'Você já tem uma refeição chamada “{{name}}”. Escolha outro nome ou desative a opção de salvar como receita.',
    thisRecipeHasNo: 'Esta receita não tem alimentos para salvar.',
    youAlreadyHaveA2: 'Você já tem uma refeição chamada “{{name}}”.',
    thatMealNoLonger: 'Essa refeição não existe mais.',
    thereIsNoMeal: 'Nenhuma refeição está aberta.',
  },
  aim: {
    lose: 'Perder',
    loseSlowly: 'Perder devagar',
    maintain: 'Manter',
    gain: 'Ganhar',
  },
  mealMessages: {
    lunch: 'Almoço',
    wheneverYoureReadyLog: 'Quando quiser, registre o que você comeu.',
    lunchTime: 'Hora do almoço',
    hadSomethingToEat: 'Comeu alguma coisa? Dá para adicionar aqui.',
    whatDidLunchLook: 'Como foi o almoço hoje?',
    takeYourTimeAdd:
      'Sem pressa. Adicione o almoço quando for melhor para você.',
    midday: 'Meio-dia',
    aLittleNoteAbout: 'Uma notinha sobre o almoço, se quiser.',
    lunchBreak: 'Pausa para o almoço',
    enjoyYourLunchYou: 'Bom almoço. Dá para adicionar depois.',
    noonIsh: 'Lá pelo meio-dia',
    whatsOnThePlate: 'O que tem no prato hoje?',
    ifYouveEatenTheres: 'Se já comeu, é só anotar aqui.',
    dinner: 'Jantar',
    wheneverYoureReadyAdd: 'Quando quiser, adicione o que você comeu.',
    dinnerTime: 'Hora do jantar',
    hadDinnerYouCan: 'Já jantou? Dá para adicionar aqui.',
    whatDidDinnerLook: 'Como foi o jantar hoje?',
    enjoyYourMealYou: 'Bom apetite. Dá para adicionar depois.',
    windingDown: 'Fim do dia',
    aLittleNoteAbout2: 'Uma notinha sobre o jantar, se quiser.',
    noRushAddIt: 'Sem pressa. Adicione quando quiser.',
    thisEvening: 'Hoje à noite',
    anythingFromTonightYoud: 'Algo desta noite que você queira guardar?',
    supper: 'Janta',
    hopeDinnerWasA:
      'Tomara que o jantar tenha sido bom. Adicione quando quiser.',
    timeToEat: 'Hora de comer',
    aLittleSomethingNow: 'Um lanchinho agora, se você ainda não comeu.',
    haveYouHadA: 'Já deu tempo de comer hoje?',
    aGoodMomentFor: 'Um bom momento para comer alguma coisa.',
    aGentleNudge: 'Só um lembrete',
    somethingToEatWould: 'Comer alguma coisa agora cairia bem.',
    takeALittleBreak: 'Que tal uma pausa para comer alguma coisa?',
    lunchWheneverYouCan: 'Hora do almoço, quando der para encaixar.',
    timeForSomethingTo: 'Que tal comer alguma coisa antes que a noite acabe?',
    beforeBed: 'Antes de dormir',
    haveYouEatenTonight:
      'Já comeu hoje à noite? Comer um pouco agora ajuda mais tarde.',
    aGoodMomentFor2: 'Um bom momento para jantar, se você ainda não jantou.',
    somethingToEatNow: 'Comer algo agora ajuda a não ir dormir com fome.',
    dinnerOrEvenA: 'Jantar, ou até um lanche, antes que fique tarde.',
    evening: 'Noite',
    haveSomethingToEat: 'Que tal comer alguma coisa enquanto ainda dá tempo?',
  },
  medication: {
    giveTheMedicationA: 'Dê um nome à medicação.',
    keepTheNameUnder: 'Use menos de {{maxNameLength}} caracteres no nome.',
  },
  reminderPlan: {
    dailyWeighIn: 'Pesagem diária',
    weeklyWeighIn: 'Pesagem semanal',
    todaysWeighInWhenever: 'A pesagem de hoje, quando você quiser.',
    thisWeeksWeighIn: 'A pesagem da semana, quando você quiser.',
    water: 'Água',
    aGlassOfWater: 'Um copo de água, se der vontade.',
    moodCheckIn: 'Registro de humor',
    howAreYouFeeling: 'Como você está hoje? Um registro rápido, se quiser.',
    medication: 'Medicação',
    timeForWheneverYoure: 'Hora de tomar {{name}}, quando puder.',
    sundays: 'Aos domingos',
    mondays: 'Às segundas',
    tuesdays: 'Às terças',
    wednesdays: 'Às quartas',
    thursdays: 'Às quintas',
    fridays: 'Às sextas',
    saturdays: 'Aos sábados',
    and: '{{minutes}} e {{minutes2}}',
    everyDay: 'Todo dia às {{minutes}}',
    anEveningNudgeIf:
      'Um lembrete à noite se a meta de hoje ainda não foi atingida, e um aviso de manhã quando um protetor foi usado',
    everyHoursTo_one: 'De hora em hora, das {{minutes}} às {{minutes2}}',
    everyHoursTo_other:
      'A cada {{count}} horas, das {{minutes}} às {{minutes2}}',
  },
  streakAlerts: {
    restCoversSteps:
      'Chegar à meta de passos soma um dia. Se não der, um dia de descanso segura a sequência.',
    restCoversStepsOrMovement:
      'Chegar à meta de passos ou de movimento soma um dia. Se não der, um dia de descanso segura a sequência.',
    restLeftSteps:
      'Chegar à meta de passos, ou tirar um dia de descanso, mantém a sequência.',
    restLeftStepsOrMovement:
      'Chegar à meta de passos ou de movimento, ou tirar um dia de descanso, mantém a sequência.',
    keepsItGoingSteps: 'Chegar à meta de passos mantém a sequência.',
    keepsItGoingStepsOrMovement:
      'Chegar à meta de passos ou de movimento mantém a sequência.',
    aStreakFreezeHas: ' Se não der, um protetor de sequência segura as pontas.',
    todaySoFar: 'Hoje até agora',
    youreDaysIn_one: 'Já é {{count}} dia. {{keep}}{{freezeLine}}',
    youreDaysIn_other: 'Já são {{count}} dias. {{keep}}{{freezeLine}}',
    yourStreak: 'Sua sequência',
    daysAndCounting_one:
      '{{count}} dia seguido até agora. {{keep}}{{freezeLine}}',
    daysAndCounting_other:
      '{{count}} dias seguidos até agora. {{keep}}{{freezeLine}}',
    thisEvening: 'Esta noite',
    yourDayStreakIs_one:
      'Sua sequência de {{count}} dia está esperando a meta de hoje.{{freezeLine}}',
    yourDayStreakIs_other:
      'Sua sequência de {{count}} dias está esperando a meta de hoje.{{freezeLine}}',
    freezeUsed: 'Protetor usado',
    aStreakFreezeCovered_one:
      'Ontem um protetor entrou em ação, e sua sequência de {{count}} dia continua de pé.',
    aStreakFreezeCovered_other:
      'Ontem um protetor entrou em ação, e sua sequência de {{count}} dias continua de pé.',
    streakProtected: 'Sequência protegida',
    yesterdayWasCoveredBy_one:
      'Um protetor cobriu ontem, e sua sequência de {{count}} dia continua valendo.',
    yesterdayWasCoveredBy_other:
      'Um protetor cobriu ontem, e seus {{count}} dias continuam valendo.',
  },
  ternExport: {
    thisFileIsntA: 'Este arquivo não é uma exportação do Tern.',
    thisExportsWeightsAre:
      'Os pesos desta exportação estão numa unidade que o Tern não consegue ler.',
  },
  trailColor: {
    arctic: 'Ártico',
    midnightSun: 'Sol da meia-noite',
    glacier: 'Geleira',
    twilight: 'Crepúsculo',
  },
  settingsContext: {
    couldntSaveYourSettings:
      'Não foi possível salvar seus ajustes — talvez eles não fiquem salvos.',
  },
  subscription: {
    freeDays_one: '{{count}} dia grátis, depois {{price}}',
    freeDays_other: '{{count}} dias grátis, depois {{price}}',
    freeWeeks_one: '{{count}} semana grátis, depois {{price}}',
    freeWeeks_other: '{{count}} semanas grátis, depois {{price}}',
    freeMonths_one: '{{count}} mês grátis, depois {{price}}',
    freeMonths_other: '{{count}} meses grátis, depois {{price}}',
    freeYears_one: '{{count}} ano grátis, depois {{price}}',
    freeYears_other: '{{count}} anos grátis, depois {{price}}',
    aYear: '{{price}} por ano',
    aMonth: '{{price}} por mês',
    saveAYear: 'Economize {{money}} por ano',
    save: 'Economize {{percent}}%',
    supporter: 'Supporter',
    yearly: 'Anual',
    monthly: 'Mensal',
    ternPlus: 'Tern Plus',
  },
  stopover: {
    bringSomethingWarming: 'Traga algo que aqueça',
    bringSomethingYoudMake: 'Traga algo que você faria para alguém querido',
    bringSomethingFromWhere: 'Traga algo do lugar onde você cresceu',
    bringSomethingThatTravels: 'Traga algo que aguente bem a viagem',
    bringSomethingYouLearned: 'Traga algo que você aprendeu com alguém',
    bringSomethingForA: 'Traga algo para uma noite sem pressa',
    bringSomethingBright: 'Traga algo colorido',
    bringSomethingYouCould: 'Traga algo que você comeria toda semana',
  },
  waterContext: {
    couldntSaveThatDrink:
      'Não foi possível salvar essa bebida — tente de novo.',
    couldntUndoThatPlease: 'Não foi possível desfazer — tente de novo.',
  },
  routes: {
    theGreenlandRoute: 'A rota da Groenlândia',
    downTheAtlanticTo:
      'Atlântico abaixo até o mar de Weddell, ida e volta, cerca de 71.000 km. A mesma rota da sua jornada.',
    theDutchRoute: 'A rota holandesa',
    acrossThreeOceansTo:
      'Por três oceanos até a Antártida Oriental, ida e volta, cerca de 90.000 km: a maior migração de ave já registrada.',
  },
  waypoint: {
    reachingYourDailyGoal: 'Chegar à sua meta diária',
    loggingAllMeals: 'Registrar todas as refeições',
    loggingBreakfast: 'Registrar o café da manhã',
    loggingLunch: 'Registrar o almoço',
    loggingDinner: 'Registrar o jantar',
    takingARestDay: 'Tirar um dia de descanso',
    reachingYourWaterGoal: 'Chegar à sua meta de água',
    loggingMovement: 'Registrar movimento',
    checkingInOnMood: 'Registrar humor e estresse',
    takingAllYourMedication: 'Tomar toda a medicação do dia',
    loggingAWeighIn: 'Registrar uma pesagem',
    reachingAStreakMilestone: 'Alcançar um marco da sequência',
    arrivingAtAStop: 'Chegar a uma parada com seu bando',
    loggingEachMeal: 'Registrar cada refeição',
  },
  waypointsContext: {
    couldntSaveYourWaypoints:
      'Não foi possível salvar seus pontos de rota — tente de novo.',
  },
  weightContext: {
    couldntSaveThatChange:
      'Não foi possível salvar essa mudança — tente de novo.',
    couldntSaveThatWeigh:
      'Não foi possível salvar essa pesagem — tente de novo.',
  },
};
