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
      'Quedar por debajo o por encima es solo información. Tern nunca te advierte y nunca afecta tu racha ni tus puntos de ruta.',
    changeTheZone: 'Cambiar la zona',
    aboutYourMacroTargets: 'Sobre tus metas de macros',
    targetsAreAReference: 'Las metas son un punto de referencia, no un límite.',
    proteinIsAMinimum:
      'La proteína es un mínimo al que llegar, así que su barra tiene una marca en tu meta y sigue llenándose después. Los carbohidratos y la grasa son guías que puedes ir llenando.',
    proteinCarbsAndFat:
      'La proteína, los carbohidratos y la grasa son guías que puedes ir llenando.',
    thePercentagesAreYour:
      'Los porcentajes son tu distribución: la parte de la energía de tus metas que aporta cada macro. Cambia la distribución, o elige una predefinida, en Ajustes y luego Metas de calorías y macros.',
  },
  intakeBars: {
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fat: 'Grasa',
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
      'Las barras muestran qué parte de la comida del día corresponde a cada grupo, según la energía (o según las porciones si no registras calorías). No hay meta. Los niveles vienen de Open Food Facts, y puedes cambiar el de cualquier alimento.',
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
      'Alimentos en su estado natural, o simplemente cocidos, congelados o secos. Los básicos de cocina, como aceite, mantequilla, azúcar y harina, también cuentan como naturales.',
    freshOrFrozenFruit:
      'Frutas y verduras frescas o congeladas, huevos, carne y pescado sin preparar, leche, yogur natural, arroz, avena, frijoles secos, nueces sin sal, café y té.',
    wholeFoodsWithSalt:
      'Alimentos naturales con sal, azúcar o aceite añadidos, o enlatados, curados, fermentados u horneados de forma sencilla.',
    freshBakedBreadCheese:
      'Pan recién horneado, queso, frijoles y verduras enlatados, atún en lata, salmón ahumado, jamón, nueces saladas y kimchi.',
    industrialProductsUsuallyWith:
      'Productos industriales, por lo general con ingredientes que no usarías al cocinar en casa, como emulsionantes, saborizantes o endulzantes.',
    softDrinksPackagedSnacks:
      'Refrescos, snacks y dulces empaquetados, cereales endulzados, fideos instantáneos, nuggets, salchichas, yogur de sabor y la mayoría del pan empaquetado.',
  },
  novaInfoSheet: {
    aboutProcessingLevels: 'Sobre los niveles de procesamiento',
    close: 'Cerrar',
    novaIsAFood:
      'NOVA es una escala de la ciencia de los alimentos que indica qué tan procesado está algo. Tern la agrupa en tres tipos de alimentos. Describen el alimento, no si deberías comerlo.',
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
      'No se pudo conectar con {{healthApp}} — inténtalo de nuevo.',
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
