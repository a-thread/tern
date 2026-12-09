import type { shared as en } from '../en/shared';
import type { Messages } from '../messages';

export const shared: Messages<typeof en> = {
  /** Inside a sentence: "No lunch today". */
  when: { today: 'hoy', yesterday: 'ayer' },
  /** Joining a list: "walk and swim". */
  list: { and: '{{first}} y {{next}}', or: '{{first}} o {{next}}' },
  action: {
    remove: 'Quitar',
    undo: 'Deshacer',
    notNow: 'Ahora no',
    cancel: 'Cancelar',
    save: 'Guardar',
    close: 'Cerrar',
    back: 'Atrás',
    add: 'Agregar',
    done: 'Listo',
    less: 'Menos',
    more: 'Más',
  },
  tabHeader: { settings: 'Ajustes' },
  calorieTargetPicker: {
    caloriesPerDay: 'calorías al día',
  },
  intakeInfoSheet: {
    close: 'Cerrar',
  },
  intakeInfoCopy: {
    aboutYourTargetZone: 'Sobre tu zona objetivo',
    aRangeToLand:
      'Un rango al que llegar a lo largo del día, no un tope que no debas pasar.',
    theZoneStartsAround:
      'La zona parte de tu meta de calorías, con un margen de alrededor del 15% hacia cada lado. Puedes definir la tuya en Metas de calorías y macros.',
    beingBelowOrAbove:
      'Quedar por debajo o por encima es solo información. Tern no te avisa de nada, y eso nunca afecta tu racha ni tus puntos de ruta.',
    changeTheZone: 'Cambiar la zona',
    aboutYourMacroTargets: 'Sobre tus metas de macros',
    targetsAreAReference: 'Las metas son un punto de referencia, no un límite.',
    proteinIsAMinimum:
      'La proteína es un mínimo al que llegar, así que su barra tiene una marca en tu meta y sigue llenándose después. Los carbohidratos y la grasa son guías que puedes ir llenando.',
    proteinCarbsAndFat:
      'La proteína, los carbohidratos y la grasa son guías que puedes ir llenando.',
    thePercentagesAreYour:
      'Los porcentajes son tu distribución: la parte de la energía de tus metas que aporta cada macro. Cambia la distribución, o elige una predefinida, en Ajustes y luego Metas de calorías y macros.',
    fiberFollowsCalories:
      'La fibra también es un mínimo, nunca un límite. Sigue tu meta de calorías: {{grams}} g por cada {{calories}} calorías.',
    fiberFollowsGuideline:
      'La fibra también es un mínimo, nunca un límite, según la recomendación habitual de {{grams}} g por cada {{calories}} calorías.',
    fiberSetByYou:
      'La fibra también es un mínimo, nunca un límite. El tuyo es {{grams}} g, que elegiste en Metas de calorías y macros.',
    aboutFiber: 'Sobre la fibra',
    manyFoodsDontListFiber:
      'Muchos alimentos no indican la fibra, así que tu total suele ser un mínimo.',
    unknownNotZero:
      'Cuando un alimento no tiene dato de fibra, Tern lo cuenta como desconocido y no como cero, y el total del día lleva un + para mostrar que puede haber más.',
    whereFiberIsMissing:
      'Los alimentos comunes suelen tenerla. A los envasados y a las recetas es a los que más les falta. Al añadir un alimento a mano, puedes escribir su fibra.',
    thePercentageIsYourMinimum:
      'El porcentaje es cuánto de tu mínimo has alcanzado.',
    changeTheMinimum: 'Cambiar el mínimo',
  },
  intakeBars: {
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fat: 'Grasa',
    fiber: 'Fibra',
    sNutrition: 'Nutrición · {{dayWord}}',
    calories: 'Calorías',
    aboutYourTargetZone: 'Sobre tu zona objetivo',
    targetZone: 'Zona objetivo',
    cal: '{{calories}} cal',
    withinYourZone: 'Dentro de tu zona',
    belowYourZoneSo: 'Por debajo de tu zona por ahora',
    aboveYourZone: 'Por encima de tu zona',
    processingLevels: 'Niveles de procesamiento',
    aboutNovaProcessingLevels: 'Sobre los niveles de procesamiento NOVA',
    cal2: '{{calories}} cal · {{percent}}%',
    macros: 'Macros',
    aboutYourMacroTargets: 'Sobre tus metas de macros',
    min: ' (mín.)',
    theBarsShowEach:
      'Cada barra es la parte de un grupo en la comida del día, según la energía (o las porciones). No hay meta. Los niveles vienen de Open Food Facts, y puedes cambiar el de cualquier alimento.',
    aboutFiber: 'Sobre la fibra',
  },
  loadingBird: {
    loading: 'Cargando',
  },
  customSplitSheet: {
    customSplit: 'Distribución personalizada',
    close: 'Cerrar',
    lower: 'Bajar {{macro}}',
    raise: 'Subir {{macro}}',
    total: 'Total',
    totalMustEqual100: 'El total tiene que sumar 100%',
    update: 'Actualizar',
  },
  macroSplitPicker: {
    macroSplit: 'Distribución de macros',
    custom: 'Personalizada',
    setYourOwnSplit: 'Define tu propia distribución',
    gramTargetsAssumeAbout:
      'Las metas en gramos suponen unas {{calorieTarget}} calorías al día: {{protein}} g de proteína, {{carbs}} g de carbohidratos y {{fat}} g de grasa.',
  },
  macroLabel: {
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fat: 'Grasa',
  },
  mealCheckInToggleRow: {
    askHowMealsWent: 'Preguntar cómo te fue con las comidas',
    aQuickNoteOn: 'Una nota rápida sobre tu saciedad y cómo te sientes',
  },
  foodTypeInfo: {
    foodInItsNatural:
      'Natural, o apenas cocido, congelado o seco. Básicos de cocina como aceite, mantequilla y harina también cuentan.',
    freshOrFrozenFruit:
      'Frutas, verduras, huevos, carne y pescado sin procesar, leche, arroz, avena, frijoles.',
    wholeFoodsWithSalt:
      'Alimentos naturales con sal, azúcar o aceite añadidos, o enlatados, curados o fermentados.',
    freshBakedBreadCheese:
      'Pan recién horneado, queso, frijoles enlatados, atún en lata, jamón, nueces saladas.',
    industrialProductsUsuallyWith:
      'Hechos con ingredientes que no usarías en casa, como emulsionantes o endulzantes.',
    softDrinksPackagedSnacks:
      'Refrescos, snacks empaquetados, cereales endulzados, fideos instantáneos, salchichas.',
  },
  novaInfoSheet: {
    aboutProcessingLevels: 'Sobre los niveles de procesamiento',
    close: 'Cerrar',
    novaIsAFood:
      'NOVA indica qué tan procesado está un alimento. Describe el alimento, no si deberías comerlo.',
    nova: '{{label}} · NOVA {{levels}}',
    forExample: 'Por ejemplo: ',
  },
  popupCard: {
    close: 'Cerrar',
    seeYourJourney: 'Ver tu viaje ›',
  },
  stepGoalSlider: {
    stepsPerDay: 'pasos al día',
    dailyStepGoal: 'Meta diaria de pasos',
    steps: '{{shown}} pasos',
    steps2: '{{steps}} pasos',
  },
  tipOverlay: {
    of: '{{position}} de {{total}}',
    ofSkipTips: '{{position}} de {{total}} · Omitir consejos',
    gotIt: 'Entendido',
  },
  bottomSheet: {
    close: 'Cerrar',
  },
  sheetChrome: {
    cancel: 'Cancelar',
    back: 'Atrás',
  },
  waterGlass: {
    glassPercentFull: 'Vaso lleno al {{percent}} por ciento',
  },
  waterMessage: {
    goalReachedNicelyDone: 'Meta cumplida. Bien hecho.',
    aFreshGlassWhenever: 'Otro vaso, cuando quieras.',
    nearlyThere: 'Ya casi.',
    overHalfway: 'Más de la mitad.',
    offToAGood: 'Buen comienzo.',
    theFirstSipsCount: 'Los primeros sorbos cuentan.',
  },
  waterCard: {
    enterAnAmountUp:
      'Ingresa una cantidad de hasta {{toDisplayVolume}} {{volumeLabel}}.',
    ofPastYourGoal: 'de {{volume}} · {{volume2}} por encima de tu meta',
    of: 'de {{volume}} · {{waterMessage}}',
    water: 'Agua',
    of2: '{{volume}} de {{volume2}}',
    goalReachedNicelyDone: 'Meta cumplida. Bien hecho.',
    addOfWater: 'Agregar {{volume}} de agua',
    addAnotherAmountOf: 'Agregar otra cantidad de agua',
    other: 'Otra',
    amountIn: 'Cantidad en {{volumeLabel}}',
    amountOfWaterIn: 'Cantidad de agua en {{volumeLabel}}',
    add: 'Agregar',
    undoLast: 'Deshacer el último ({{volume}})',
  },
  weightTrend: {
    goal: 'meta {{number}}',
  },
  zoneStepper: {
    minimum: 'mínimo',
    maximum: 'máximo',
    lowerTheZone: 'Bajar el {{label}} de la zona',
    raiseTheZone: 'Subir el {{label}} de la zona',
  },
  useConnectHealth: {
    isConnected: 'Ya hay conexión con {{healthApp}}.',
    isConnectedAllowTern:
      'Ya hay conexión con {{healthApp}}. Permite que Tern lea los entrenamientos de {{healthApp}} para contarlos.',
    isntAvailableOnThis:
      '{{healthApp}} no está disponible en este dispositivo.',
    ternStillNeedsPermission:
      'Tern todavía necesita permiso para leer tus pasos.',
    couldntConnectPleaseTry:
      'No se pudo conectar con {{healthApp}}. Inténtalo de nuevo.',
  },
  confirm: {
    cancel: 'Cancelar',
  },
  healthApp: {
    /** What the phone's health app is called: Apple's is "Salud" in Spanish, "Saúde" in Portuguese. */
    apple: 'Salud',
    google: 'Health Connect',
    settingsHealthDataAccess:
      'Ajustes > Salud > Acceso a datos y dispositivos > Tern',
  },
  storeApp: {
    googlePlay: 'Google Play',
    theAppStore: 'la App Store',
  },
};
