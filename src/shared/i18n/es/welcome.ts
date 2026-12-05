import type { welcome as en } from '../en/welcome';
import type { Messages } from '../messages';

export const welcome: Messages<typeof en> = {
  account: {
    syncedAndBackedUp:
      'Sincronizado y respaldado: si pierdes el teléfono, no pierdes nada',
    theSameTernOn: 'El mismo Tern en más de un teléfono',
    yoursNoAdsAnd: 'Es tuyo: sin anuncios y nada se vende',
    keepYourDataSafe: 'Protege tus datos',
    youCanUseTern:
      'Puedes usar Tern sin una cuenta. Crea una con Tern Plus para respaldar tus datos y usar Tern en otros teléfonos.',
    createAnAccount: 'Crear una cuenta',
    iAlreadyHaveAn: 'Ya tengo una cuenta',
    skip: 'Omitir',
    keepOnThisPhone: 'Mantener en este teléfono',
  },
  calorieTarget: {
    yourDailyCalorieTarget: 'Tu objetivo diario de calorías',
    aStartingPointYou: 'Un punto de partida. Puedes cambiarlo cuando quieras.',
    showIt: 'Mostrarlo',
    showIntakeBars: 'Mostrar barras de consumo',
    caloriesAgainstASoft: 'Calorías frente a una zona flexible en Comida y Hoy',
    adaptMyTarget: 'Adaptar mi objetivo',
    learnsHowMuchEnergy:
      'Aprende cuánta energía usas a partir de tu registro y la tendencia de tu peso',
    aimingTo: 'Lo que buscas',
  },
  wizardStep: {
    skip: 'Omitir',
    next: 'Siguiente',
    stepOf: 'Paso {{step}} de {{steps}}',
  },
  foodStyle: {
    foodLoggingOptions: 'Opciones para registrar comida',
    pickWhatToTrack:
      'Elige qué registrar. Los objetivos son de referencia y nunca afectan tus puntos de ruta.',
    trackCalories: 'Registrar calorías',
    aDailyCalorieTarget:
      'Un objetivo diario de calorías y el conteo de calorías',
    trackMacros: 'Registrar macros',
    proteinCarbAndFat: 'Objetivos de proteína, carbohidratos y grasa',
    justWhatYouAte: 'Solo lo que comiste y cuándo, sin números.',
  },
  intro: {
    waypointsForLoggingMoving:
      'Puntos de ruta por registrar, moverte y descansar',
    restDaysKeepYour: 'Los días de descanso mantienen tu racha',
    targetsAreGuidesNothing:
      'Los objetivos son guías: nada se marca, ni por encima ni por debajo',
    progressAnswersToYour: 'El progreso va a tu ritmo',
    aMinuteOfSetup: 'Un minuto de configuración, y Hoy es tuyo.',
    getStarted: 'Empezar',
    skipSetup: 'Omitir configuración',
    iAlreadyHaveAn: 'Ya tengo una cuenta',
  },
  macroTargets: {
    yourMacroTargets: 'Tus objetivos de macros',
    aStartingPointYou: 'Un punto de partida. Puedes cambiarlos cuando quieras.',
    showIt: 'Mostrarlos',
    showIntakeBars: 'Mostrar barras de consumo',
    proteinCarbsAndFat:
      'Proteína, carbohidratos y grasa frente a tus objetivos en Comida y Hoy',
    proteinAsAMinimum: 'Proteína como mínimo',
    somethingToReachNot: 'Algo que alcanzar, no un límite',
  },
  remindersStep: {
    aNudgeNowAnd: '¿Un recordatorio de vez en cuando?',
    remindersGoQuietOnce:
      'Los recordatorios se silencian cuando algo ya está hecho, y en los días de descanso.',
    turnOnReminders: 'Activar recordatorios',
    mealReminders: 'Recordatorios de comidas',
    ifAMealIs: '{{meals}}, si una comida sigue pendiente',
    remindersToEat: 'Recordatorios para comer',
    withNothingToLog: '{{eat}}, sin nada que registrar',
    weighInReminder: 'Recordatorio de pesaje',
  },
  steps: {
    stepsComeFromYour: 'Los pasos vienen de tu teléfono',
    ternReadsYourSteps:
      'Tern lee tus pasos y entrenamientos de {{healthApp}}, y nunca los comparte.',
    ternReadsYourSteps2:
      'Tern lee tus pasos de {{healthApp}}, y nunca los comparte.',
    connected: 'Conectado',
    countStepsWithoutTyping: 'Cuenta tus pasos sin escribirlos',
    connect: 'Conectar {{healthApp}}',
    connect2: 'Conectar',
    dailyStepGoal: 'Meta diaria de pasos',
  },
  targetZone: {
    yourTargetZone: 'Tu zona objetivo',
    theRangeShownOn:
      'El rango que se muestra en tus barras de consumo. Estar por encima o por debajo es solo información, y nunca se marca.',
    zoneFromToCalories: 'Zona de {{min}} a {{max}} calorías',
    low: 'Mínimo',
    high: 'Máximo',
    itStarts15Either:
      'Empieza un 15% por debajo y por encima de tu objetivo. Omite este paso para que siga a tu objetivo.',
  },
  track: {
    whatToKeepTrack: 'Qué registrar',
    pickAFewYou: 'Elige algunas cosas. Puedes cambiar todo esto en Ajustes.',
    alongsideYourSteps: 'Además de tus pasos',
    food: 'Comida',
    mealsWithCaloriesAnd: 'Comidas, con o sin calorías y macros',
    weight: 'Peso',
    shownAsAWeekly: 'Se muestra como tendencia semanal',
    water: 'Agua',
    glassesThroughTheDay: 'Vasos a lo largo del día',
    moodAndStress: 'Ánimo y estrés',
    aShortDailyCheck: 'Un breve registro de ánimo diario',
    movement: 'Movimiento',
    swimsRidesLiftingAnd:
      'Natación, bici, pesas y clases que los pasos no cuentan',
    stepsAreAlwaysPart:
      'Los pasos siempre son parte de Tern. El movimiento es otra forma de lograr un día de meta.',
    units: 'Unidades',
    poundsOunces: 'Libras, onzas',
    kilogramsMl: 'Kilogramos, ml',
  },
};
