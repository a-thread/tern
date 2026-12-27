import { domainNotifications } from './domainNotifications';
import type { domain as en } from '../en/domain';
import type { Messages } from '../messages';

export const domain: Messages<typeof en> = {
  ...domainNotifications,
  savedMeals: {
    giveTheMealA: 'Ponle un nombre a la comida.',
    keepTheNameUnder:
      'El nombre debe tener menos de {{maxNameLength}} caracteres.',
    isARecipePick:
      '“{{name}}” es una receta. Elige otro nombre para guardar estos alimentos como comida.',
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
  medication: {
    giveTheMedicationA: 'Ponle un nombre al medicamento.',
    keepTheNameUnder:
      'El nombre debe tener menos de {{maxNameLength}} caracteres.',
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
