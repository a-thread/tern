import { domainNotifications } from './domainNotifications';
import type { domain as en } from '../en/domain';
import type { Messages } from '../messages';

export const domain: Messages<typeof en> = {
  ...domainNotifications,
  savedMeals: {
    giveTheMealA: 'Dê um nome à refeição.',
    keepTheNameUnder:
      'O nome precisa ter menos de {{maxNameLength}} caracteres.',
    isARecipePick:
      '“{{name}}” é uma receita. Escolha outro nome para salvar estes alimentos como refeição.',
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
  medication: {
    giveTheMedicationA: 'Dê um nome à medicação.',
    keepTheNameUnder: 'Use menos de {{maxNameLength}} caracteres no nome.',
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
