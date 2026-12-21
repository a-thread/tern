import type { welcome as en } from '../en/welcome';
import type { Messages } from '../messages';

export const welcome: Messages<typeof en> = {
  account: {
    onlineFoodSearch: 'Busca productos envasados y más por nombre',
    targetThatLearns: 'Un objetivo de calorías que aprende de tu registro',
    ternariesWithFriends: 'Vuela un ave compartida con amigos',
    ternPlusIsOn: 'Tern Plus está activo',
    getMoreFromTern: 'Aprovecha más Tern',
    makeAnAccountToSync: 'Crea una cuenta para sincronizar y volar con amigos, o sigue en este teléfono.',
    trackingIsFree: 'Registrar es gratis y se queda en este teléfono. Tern Plus añade:',
    seeTernPlus: 'Ver Tern Plus',
    theSameTernOn: 'El mismo Tern en más de un teléfono',
    createAnAccount: 'Crear una cuenta',
    iAlreadyHaveAn: 'Ya tengo una cuenta',
    skip: 'Omitir',
    keepOnThisPhone: 'Guardar en este teléfono',
  },
  calorieTarget: {
    yourDailyCalorieTarget: 'Tu meta diaria de calorías',
    aStartingPointYou: 'Un punto de partida. Puedes cambiarlo cuando quieras.',
    showIt: 'Mostrarlo',
    showIntakeBars: 'Mostrar barras de consumo',
    caloriesAgainstASoft: 'Calorías frente a una zona flexible en Comida y Hoy',
    adaptMyTarget: 'Adaptar mi meta',
    learnsHowMuchEnergy:
      'Aprende cuánta energía gastas a partir de tu registro y la tendencia de tu peso',
    aimingTo: 'Quiero',
  },
  wizardStep: {
    skip: 'Omitir',
    next: 'Siguiente',
    stepOf: 'Paso {{step}} de {{steps}}',
  },
  foodStyle: {
    foodLoggingOptions: 'Opciones para registrar comida',
    pickWhatToTrack:
      'Elige qué registrar. Las metas son de referencia y nunca afectan tus puntos de ruta.',
    trackCalories: 'Registrar calorías',
    aDailyCalorieTarget: 'Una meta diaria de calorías y el conteo de calorías',
    trackMacros: 'Registrar macros',
    proteinCarbAndFat: 'Metas de proteína, carbohidratos y grasa',
    justWhatYouAte: 'Solo lo que comiste y cuándo, sin números.',
  },
  intro: {
    waypointsForLoggingMoving:
      'Puntos de ruta por registrar, moverte y descansar',
    restDaysKeepYour: 'Los días de descanso mantienen tu racha',
    targetsAreGuidesNothing:
      'Las metas son guías: nada se marca, ni por encima ni por debajo',
    progressAnswersToYour: 'El progreso va a tu ritmo',
    aMinuteOfSetup: 'Un minuto de configuración, y Hoy es tuyo.',
    getStarted: 'Empezar',
    skipSetup: 'Omitir configuración',
    iAlreadyHaveAn: 'Ya tengo una cuenta',
  },
  macroTargets: {
    yourMacroTargets: 'Tus metas de macros',
    aStartingPointYou: 'Un punto de partida. Puedes cambiarlos cuando quieras.',
    showIt: 'Mostrarlos',
    showIntakeBars: 'Mostrar barras de consumo',
    proteinCarbsAndFat:
      'Proteína, carbohidratos y grasa frente a tus metas en Comida y Hoy',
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
    install: 'Instalar {{healthApp}}',
    install2: 'Instalar',
    update: 'Actualizar {{healthApp}}',
    update2: 'Actualizar',
    installFirst: 'Instálalo para contar pasos sin escribirlos',
    updateFirst: 'Actualízalo para contar pasos sin escribirlos',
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
      'Empieza un 15% por debajo y por encima de tu meta. Si omites este paso, se ajustará sola a tu meta.',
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
    sleep: 'Sueño',
    fromARingOrWatch: 'De un anillo o reloj, o registrado a mano',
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
