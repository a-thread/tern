import type { domain as en } from '../en/domain';
import type { Messages } from '../messages';

export const domain: Messages<typeof en> = {
  savedMeals: {
    giveTheMealA: 'Ponle un nombre a la comida.',
    keepTheNameUnder:
      'El nombre debe tener menos de {{maxNameLength}} caracteres.',
    isARecipePick:
      '“{{name}}” es una receta. Elige otro nombre para guardar estos alimentos como comida.',
  },
  /** What Android's settings call Tern's notifications. */
  reminders: {
    channel: 'Recordatorios',
    trialTitle: 'Tu prueba gratis termina en 3 días',
    trialBody:
      'Después se cobra Tern Plus, a menos que canceles en tu tienda de apps.',
  },
  fiber: {
    grams: '{{grams}} g',
    atLeast: '{{grams}} g+',
    unknown: '–',
    amountAtLeast: '{{grams}}+',
  },
  /** A meal inside a sentence: "Log lunch". */
  mealWord: {
    breakfast: 'desayuno',
    lunch: 'almuerzo',
    dinner: 'cena',
    snack: 'snack',
  },
  activityContext: {
    couldntSaveThatRest:
      'No se pudo guardar ese día de descanso. Inténtalo de nuevo.',
  },
  barcodeFoodsContext: {
    couldntRememberThatBarcode: 'No se pudo guardar ese código de barras.',
  },
  dayNotesContext: {
    couldntRemoveYourNote: 'No se pudo quitar tu nota. Inténtalo de nuevo.',
    couldntSaveYourNote: 'No se pudo guardar tu nota. Inténtalo de nuevo.',
  },
  unwellDaysContext: {
    couldntSaveThatDay: 'No se pudo guardar ese día. Inténtalo de nuevo.',
  },
  foodContext: {
    couldntSaveThatChange:
      'No se pudo guardar ese cambio. Se actualizó tu registro.',
  },
  macroSplit: {
    balanced: 'Equilibrada',
    steadyEnergyAndFullness: 'Energía y saciedad estables',
    higherProtein: 'Más proteína',
    helpsYouFeelFuller: 'Ayuda a sentir saciedad por más tiempo',
    lowerCarb: 'Menos carbohidratos',
    steadierMealSatisfaction: 'Satisfacción más estable en las comidas',
  },
  meals: {
    breakfast: 'Desayuno',
    lunch: 'Almuerzo',
    dinner: 'Cena',
    snacks: 'Snacks',
  },
  servings: {
    servings_one: '{{servings}} porción',
    servings_other: '{{servings}} porciones',
  },
  tierGroups: {
    whole: 'Natural',
    processed: 'Procesado',
    ultraProcessed: 'Ultraprocesado',
    nova: '{{label}}, NOVA {{levels}}',
  },
  mealCheckInsContext: {
    couldntSaveHowThe:
      'No se pudo guardar cómo fue la comida. Inténtalo de nuevo.',
    couldntUndoThatPlease: 'No se pudo deshacer. Inténtalo de nuevo.',
  },
  mealCheckIn: {
    stillHungry: 'Aún con hambre',
    aLittleHungry: 'Algo de hambre',
    satisfied: 'A gusto',
    full: 'Estómago lleno',
    tooFull: 'Con pesadez',
    rough: 'Mal',
    low: 'Bajón',
    okay: 'Normal',
    good: 'Bien',
    great: 'Genial',
    feeling: '{{mealScoreWord}} · sensación: {{mealScoreWord2}}',
  },
  medicationContext: {
    couldntSaveThatPlease: 'No se pudo guardar. Inténtalo de nuevo.',
  },
  moodEntry: {
    veryLow: 'Muy bajo',
    low: 'Bajo',
    down: 'Algo bajo',
    okay: 'Normal',
    good: 'Bien',
    great: 'Genial',
    calm: 'En calma',
    relaxed: 'Sin tensión',
    mild: 'Leve',
    some: 'Moderado',
    tense: 'Con tensión',
    high: 'Alto',
    veryHigh: 'Muy alto',
  },
  digestion: {
    rough: 'Difícil',
    hardGoing: 'Costó',
    okay: 'Regular',
    good: 'Bien',
    wentGreat: 'Muy bien',
  },
  digestionContext: {
    couldntSave: 'No se pudo guardar. Inténtalo de nuevo.',
    couldntRemove: 'No se pudo quitar. Inténtalo de nuevo.',
  },
  sleep: {
    length: '{{hours}} h {{minutes}} min',
    lengthHours: '{{hours}} h',
    lengthMinutes: '{{minutes}} min',
    fromTo: 'de {{from}} a {{to}}',
    restless: 'Noche inquieta',
    poor: 'Mala noche',
    okay: 'Regular',
    rested: 'Buen descanso',
    wellRested: 'Muy buen descanso',
  },
  sleepContext: {
    couldntSave: 'No se pudo guardar esa noche. Inténtalo de nuevo.',
    couldntRemove: 'No se pudo quitar esa noche. Inténtalo de nuevo.',
  },
  moodContext: {
    couldntSaveYourCheck:
      'No se pudo guardar tu registro de ánimo. Inténtalo de nuevo.',
    couldntUndoThatPlease: 'No se pudo deshacer. Inténtalo de nuevo.',
  },
  movementEntry: {
    /** "35 min swim" */
    amountKind: '{{amount}} de {{kind}}',
    /** "50 min · swim and walk" */
    amountsKinds: '{{amounts}} · {{kinds}}',
    walking: 'Caminata',
    running: 'Carrera',
    hiking: 'Senderismo',
    biking: 'Ciclismo',
    swimming: 'Natación',
    strengthTraining: 'Entrenamiento de fuerza',
    cleaning: 'Limpieza',
    shovelingSnow: 'Quitar nieve con pala',
    gardening: 'Jardinería',
    dancing: 'Baile',
    rowing: 'Remo',
    kayaking: 'Kayak',
    elliptical: 'Elíptica',
    hiit: 'HIIT',
    circuitTraining: 'Entrenamiento en circuito',
    yoga: 'Yoga',
    pilates: 'Pilates',
    stretching: 'Estiramientos',
    physicalTherapy: 'Fisioterapia',
    aerobics: 'Aeróbicos',
    boxing: 'Boxeo',
    martialArts: 'Artes marciales',
    basketball: 'Básquetbol',
    soccer: 'Fútbol',
    tennis: 'Tenis',
    pickleball: 'Pickleball',
    volleyball: 'Vóleibol',
    golf: 'Golf',
    climbing: 'Escalada',
    skiing: 'Esquí',
    skating: 'Patinaje',
    other: 'Otro',
    time: 'Tiempo',
    steps: 'Pasos',
    steps2: '{{n}} pasos',
    // Feminine: they read as "Intensidad: baja".
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
    min: '{{total}} min',
  },
  movementContext: {
    couldntSaveThatMovement:
      'No se pudo guardar esa actividad. Inténtalo de nuevo.',
    couldntSaveThatChange: 'No se pudo guardar ese cambio. Inténtalo de nuevo.',
    couldntRemoveThatPlease: 'No se pudo quitar. Inténtalo de nuevo.',
  },
  mealDraft: {
    addAtLeastOne: 'Agrega al menos un alimento.',
    youAlreadyHaveA: 'Ya tienes una comida llamada “{{name}}”.',
  },
  savedMealsContext: {
    couldntSaveThatMeal:
      'No se pudo guardar esa comida. Se actualizó tu lista.',
    addSomeFoodsTo: 'Primero agrega algunos alimentos a esta comida.',
    youAlreadyHaveA:
      'Ya tienes una comida llamada “{{name}}”. Elige otro nombre o desactiva la opción de guardarla como receta.',
    thisRecipeHasNo: 'Esta receta no tiene alimentos para guardar.',
    youAlreadyHaveA2: 'Ya tienes una comida llamada “{{name}}”.',
    thatMealNoLonger: 'Esa comida ya no existe.',
    thereIsNoMeal: 'No hay ninguna comida abierta.',
  },
  aim: {
    lose: 'Bajar',
    loseSlowly: 'Bajar despacio',
    maintain: 'Mantener',
    gain: 'Subir',
  },
  mealMessages: {
    lunch: 'Almuerzo',
    wheneverYoureReadyLog: 'Cuando quieras, registra lo que comiste.',
    lunchTime: 'Hora del almuerzo',
    hadSomethingToEat: '¿Ya comiste algo? Puedes agregarlo aquí.',
    whatDidLunchLook: '¿Qué hubo de almuerzo hoy?',
    takeYourTimeAdd:
      'Tómate tu tiempo. Agrega el almuerzo cuando te venga bien.',
    midday: 'Mediodía',
    aLittleNoteAbout: 'Una notita sobre el almuerzo, si quieres.',
    lunchBreak: 'Pausa para almorzar',
    enjoyYourLunchYou: 'Disfruta tu almuerzo. Puedes agregarlo después.',
    noonIsh: 'Casi mediodía',
    whatsOnThePlate: '¿Qué hay en el plato hoy?',
    ifYouveEatenTheres: 'Si ya comiste, puedes anotarlo aquí.',
    dinner: 'Cena',
    wheneverYoureReadyAdd: 'Cuando quieras, agrega lo que comiste.',
    dinnerTime: 'Hora de la cena',
    hadDinnerYouCan: '¿Ya cenaste? Puedes agregarlo aquí.',
    whatDidDinnerLook: '¿Qué hubo de cena esta noche?',
    enjoyYourMealYou: 'Buen provecho. Puedes agregarla después.',
    windingDown: 'Cerrando el día',
    aLittleNoteAbout2: 'Una notita sobre la cena, si quieres.',
    noRushAddIt: 'Sin prisa. Agrégala cuando quieras.',
    thisEvening: 'Esta noche',
    anythingFromTonightYoud: '¿Algo de esta noche que quieras recordar?',
    supper: 'Hora de cenar',
    hopeDinnerWasA: 'Ojalá hayas disfrutado la cena. Agrégala cuando quieras.',
    timeToEat: 'Hora de comer',
    aLittleSomethingNow: 'Un bocado ahora, si todavía no has comido.',
    haveYouHadA: '¿Ya tuviste un momento para comer hoy?',
    aGoodMomentFor: 'Un buen momento para comer algo.',
    aGentleNudge: 'Un recordatorio amable',
    somethingToEatWould: 'Comer algo ahora te caería bien.',
    takeALittleBreak: 'Tómate una pausa y come algo.',
    lunchWheneverYouCan: 'Un espacio para el almuerzo, cuando puedas.',
    timeForSomethingTo: 'Un momento para comer algo antes de que acabe el día.',
    beforeBed: 'Antes de dormir',
    haveYouEatenTonight: '¿Ya cenaste? Comer algo ahora te ayudará más tarde.',
    aGoodMomentFor2: 'Un buen momento para la cena, si todavía no has cenado.',
    somethingToEatNow: 'Un bocadito ahora, para no irte a dormir con hambre.',
    dinnerOrEvenA:
      'La cena, o aunque sea un snack, antes de que se haga tarde.',
    evening: 'Noche',
    haveSomethingToEat: 'Come algo, que todavía hay tiempo.',
  },
  medication: {
    giveTheMedicationA: 'Ponle un nombre al medicamento.',
    keepTheNameUnder:
      'El nombre debe tener menos de {{maxNameLength}} caracteres.',
  },
  reminderPlan: {
    dailyWeighIn: 'Pesaje diario',
    weeklyWeighIn: 'Pesaje semanal',
    todaysWeighInWhenever: 'El pesaje de hoy, cuando quieras.',
    thisWeeksWeighIn: 'El pesaje de esta semana, cuando quieras.',
    water: 'Agua',
    aGlassOfWater: 'Un vaso de agua, si se te antoja.',
    moodCheckIn: 'Registro de ánimo',
    howAreYouFeeling: '¿Cómo te sientes hoy? Un registro rápido, si quieres.',
    medication: 'Medicamento',
    timeForWheneverYoure: 'Hora de {{name}}, cuando te venga bien.',
    sundays: 'Los domingos',
    mondays: 'Los lunes',
    tuesdays: 'Los martes',
    wednesdays: 'Los miércoles',
    thursdays: 'Los jueves',
    fridays: 'Los viernes',
    saturdays: 'Los sábados',
    and: '{{minutes}} y {{minutes2}}',
    everyDay: 'Todos los días, {{minutes}}',
    anEveningNudgeIf:
      'Un aviso por la noche si aún no cumples la meta de hoy, y una nota por la mañana si se usó un protector',
    everyHoursTo_one: 'Cada hora, de {{minutes}} a {{minutes2}}',
    everyHoursTo_other: 'Cada {{count}} horas, de {{minutes}} a {{minutes2}}',
  },
  streakAlerts: {
    restCoversSteps:
      'Llegar a tu meta de pasos suma un día. Si no, un día de descanso mantiene tu racha.',
    restCoversStepsOrMovement:
      'Llegar a tu meta de pasos o de movimiento suma un día. Si no, un día de descanso mantiene tu racha.',
    restLeftSteps:
      'Llegar a tu meta de pasos, o tomar un día de descanso, mantiene tu racha.',
    restLeftStepsOrMovement:
      'Llegar a tu meta de pasos o de movimiento, o tomar un día de descanso, mantiene tu racha.',
    keepsItGoingSteps: 'Llegar a tu meta de pasos mantiene tu racha.',
    keepsItGoingStepsOrMovement:
      'Llegar a tu meta de pasos o de movimiento mantiene tu racha.',
    aStreakFreezeHas: ' Si no, un protector de racha te cubre.',
    todaySoFar: 'Así va tu día',
    youreDaysIn_one: 'Llevas {{count}} día. {{keep}}{{freezeLine}}',
    youreDaysIn_other: 'Llevas {{count}} días. {{keep}}{{freezeLine}}',
    yourStreak: 'Tu racha',
    daysAndCounting_one: 'Ya va {{count}} día. {{keep}}{{freezeLine}}',
    daysAndCounting_other: 'Ya van {{count}} días. {{keep}}{{freezeLine}}',
    thisEvening: 'Esta noche',
    yourDayStreakIs_one:
      'Tu racha de {{count}} día está esperando la meta de hoy.{{freezeLine}}',
    yourDayStreakIs_other:
      'Tu racha de {{count}} días está esperando la meta de hoy.{{freezeLine}}',
    freezeUsed: 'Protector usado',
    aStreakFreezeCovered_one:
      'Un protector de racha cubrió el día de ayer, así que tu racha de {{count}} día sigue en pie.',
    aStreakFreezeCovered_other:
      'Un protector de racha cubrió el día de ayer, así que tu racha de {{count}} días sigue en pie.',
    streakProtected: 'Racha protegida',
    yesterdayWasCoveredBy_one:
      'Un protector cubrió el día de ayer y tu racha de {{count}} día sigue en pie.',
    yesterdayWasCoveredBy_other:
      'Un protector cubrió el día de ayer y tus {{count}} días siguen en pie.',
  },
  ternExport: {
    thisFileIsntA: 'Este archivo no es una exportación de Tern.',
    thisExportsWeightsAre:
      'Los pesos de esta exportación están en una unidad que Tern no puede leer.',
  },
  trailColor: {
    arctic: 'Ártico',
    midnightSun: 'Sol de medianoche',
    glacier: 'Glaciar',
    twilight: 'Crepúsculo',
  },
  settingsContext: {
    couldntSaveYourSettings:
      'No se pudieron guardar tus ajustes. Es posible que no se mantengan.',
  },
  subscription: {
    freeDays_one: '{{count}} día gratis, después {{price}}',
    freeDays_other: '{{count}} días gratis, después {{price}}',
    freeWeeks_one: '{{count}} semana gratis, después {{price}}',
    freeWeeks_other: '{{count}} semanas gratis, después {{price}}',
    freeMonths_one: '{{count}} mes gratis, después {{price}}',
    freeMonths_other: '{{count}} meses gratis, después {{price}}',
    freeYears_one: '{{count}} año gratis, después {{price}}',
    freeYears_other: '{{count}} años gratis, después {{price}}',
    aYear: '{{price}} al año',
    aMonth: '{{price}} al mes',
    saveAYear: 'Ahorra {{money}} al año',
    save: 'Ahorra {{percent}}%',
    supporter: 'Supporter',
    yearly: 'Anual',
    monthly: 'Mensual',
    ternPlus: 'Tern Plus',
  },
  stopover: {
    bringSomethingWarming: 'Trae algo que reconforte',
    bringSomethingYoudMake: 'Trae algo que prepararías para alguien querido',
    bringSomethingFromWhere: 'Trae algo del lugar donde creciste',
    bringSomethingThatTravels: 'Trae algo que aguante bien el viaje',
    bringSomethingYouLearned: 'Trae algo que aprendiste de alguien',
    bringSomethingForA: 'Trae algo para una noche tranquila',
    bringSomethingBright: 'Trae algo lleno de color',
    bringSomethingYouCould: 'Trae algo que podrías comer cada semana',
  },
  waterContext: {
    couldntSaveThatDrink: 'No se pudo guardar esa bebida. Inténtalo de nuevo.',
    couldntUndoThatPlease: 'No se pudo deshacer. Inténtalo de nuevo.',
  },
  routes: {
    theGreenlandRoute: 'La ruta de Groenlandia',
    downTheAtlanticTo:
      'Por el Atlántico hasta el mar de Weddell y de vuelta, unos 71,000 km. La misma ruta que tu propio viaje.',
    theDutchRoute: 'La ruta holandesa',
    acrossThreeOceansTo:
      'A través de tres océanos hasta la Antártida Oriental y de vuelta, unos 90,000 km: la migración de aves más larga registrada.',
  },
  waypoint: {
    reachingYourDailyGoal: 'Llegar a tu meta diaria',
    loggingAllMeals: 'Registrar todas las comidas',
    loggingBreakfast: 'Registrar el desayuno',
    loggingLunch: 'Registrar el almuerzo',
    loggingDinner: 'Registrar la cena',
    takingARestDay: 'Tomar un día de descanso',
    reachingYourWaterGoal: 'Llegar a tu meta de agua',
    loggingMovement: 'Registrar movimiento',
    checkingInOnMood: 'Registrar ánimo y estrés',
    takingAllYourMedication: 'Tomar todos tus medicamentos',
    loggingAWeighIn: 'Registrar un pesaje',
    reachingAStreakMilestone: 'Alcanzar un hito de racha',
    arrivingAtAStop: 'Llegar a una parada con tu terna',
    loggingEachMeal: 'Registrar cada comida',
  },
  waypointsContext: {
    couldntSaveYourWaypoints:
      'No se pudieron guardar tus puntos de ruta. Inténtalo de nuevo.',
  },
  weightContext: {
    couldntSaveThatChange: 'No se pudo guardar ese cambio. Inténtalo de nuevo.',
    couldntSaveThatWeigh: 'No se pudo guardar ese pesaje. Inténtalo de nuevo.',
  },
};
