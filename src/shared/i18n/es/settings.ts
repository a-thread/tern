import type { settings as en } from '../en/settings';
import type { Messages } from '../messages';

export const settings: Messages<typeof en> = {
  about: {
    aboutTern: 'Acerca de Tern',
    aKinderTrackerBuilt:
      'Un seguimiento más amable, pensado para el largo plazo',
    ternIsNamedFor:
      'Tern™ lleva el nombre del charrán ártico, el ave con la migración más larga del planeta. Cada día que estás presente, el tuyo vuela un poco más lejos.',
    whatTernPromises: 'Lo que Tern promete',
    rewardedForWhatYou:
      '• Te premia por lo que haces, nunca por la báscula ni por las calorías.',
    restDaysCountAs: '• Los días de descanso cuentan como estar presente.',
    hideTheNumbersOr:
      '• Oculta los números o desactiva el peso, las rachas y las metas, gratis.',
    noAdsNoAccount:
      '• Sin anuncios, sin cuenta obligatoria y sin vender nunca tus datos.',
    aTrackingToolNot: '• Una herramienta de seguimiento, no consejo médico.',
    aLetterFromAiden: 'Una carta de Aiden',
    supportTern: 'Apoya a Tern',
    bringTernAFish: 'Llévale un pez a Tern',
    ifTernHasHelped:
      'Si Tern te ha ayudado, puedes dejar una propina. No desbloquea nada.',
  },
  letterRest: {
    couldntOpen: 'No se pudo abrir {{what}}.',
    withFeedbackFromMy:
      'Con los comentarios de mi pareja, agregué protecciones contra otras trampas del seguimiento, la comida y el movimiento, más formas de tomar notas, y las ternas, para mandarnos recetas y pececitos.',
    myHopeIsThat:
      'Mi deseo es que Tern siga siendo gratis, y que Tern Plus cubra la cuenta y la sincronización, para que personas como nosotros sigamos volando hacia nuestras metas, y más allá.',
    ifYoureAFellow:
      'Si también programas (o solo te da curiosidad), puedes ver el código fuente en GitHub. Y si Tern conecta contigo, ¡me encantaría saber de ti!',
    iHopeYouGet:
      'Ojalá este proyecto te dé un poco de la alegría que me ha dado a mí.',
    sourceCodeOnGithub: 'Código fuente en GitHub',
    emailAiden: 'Escribirle a Aiden',
    yourMailApp: 'tu app de correo',
  },
  letter: {
    iMadeTernFor:
      'Hice Tern para mí. Usaba una app que se presentaba como una herramienta para ayudarme a bajar de peso y cuidar mi salud, pero terminé volviendo a viejos hábitos de alimentación desordenada. Así que, en mis ratos libres, empecé a construir algo diferente: una app que se sintiera bien, a la que quisiera volver, y que no intentara venderme nada ni vender nada mío.',
    readTheWholeLetter: 'Leer la carta completa',
  },
  supporterRow: {
    becomeASupporter: 'Hazte Supporter',
    ternPlusEveryYear:
      'Tern Plus cada año, con un color de estela para tu charrán',
  },
  tipTile: {
    aFish: 'Un {{fish}}',
    tipA: 'Propina de {{price}}: un {{fish}}',
  },
  tipFish: {
    capelin: 'capelán',
    herring: 'arenque',
    sandEel: 'lanzón',
  },
  tipThanks: {
    thankYouForThe: 'Gracias por el {{fish}}. Así Tern sigue volando.',
    thankYouYourTip:
      'Gracias. Tu propina se completará cuando se procese el pago.',
  },
  tipJar: {
    couldntReachTheStore:
      'No se pudo conectar con la tienda. Inténtalo de nuevo.',
  },
  aboutSummary: {
    whyTernExistsAnd: 'Por qué existe Tern, y cómo dejar una propina',
    whyTernExists: 'Por qué existe Tern',
  },
  activitySettings: {
    stepsAndActivity: 'Pasos y actividad',
    steps: 'Pasos',
    movement: 'Movimiento',
    reminder: 'Recordatorio',
  },
  movementSettingsRows: {
    allowTernToRead:
      'Permite que Tern lea los entrenamientos de {{healthAppName}} para contarlos.',
    trackMovement: 'Registrar movimiento',
    swimsRidesLiftingClasses:
      'Natación, bici, pesas, clases: sin calorías, solo minutos',
    countsAsAGoal: 'Cuenta como día de meta',
    minutesOfMovementMakes:
      '{{movementGoalMinutes}} minutos de movimiento lo convierten en día de meta, aunque no completes tus pasos. Caminar y correr ya cuentan como pasos.',
    fewerMinutes: 'Menos minutos',
    moreMinutes: 'Más minutos',
  },
  restDaysRow: {
    restDays: 'Días de descanso',
    perWeekStreakProtected: '{{restDaysPerWeek}} por semana, racha protegida',
    none: 'Ninguno',
  },
  stepGoalRow: {
    dailyStepGoal: 'Meta diaria de pasos',
  },
  accountSection: {
    tern: 'Tern {{version}}',
    signOut: 'Cerrar sesión',
  },
  eatReminderRows: {
    remindersToEat: 'Recordatorios para comer',
    aGentleNudgeTo: 'Un recordatorio amable para comer, sin nada que registrar',
    midday: 'Mediodía',
    evening: 'Noche',
  },
  logHomeMark: {
    syncedToYourAccount: 'Sincronizado con tu cuenta',
    keptOnThisPhone: 'Guardado en este teléfono',
  },
  mealReminderRows: {
    mealReminders: 'Recordatorios de comidas',
    midday: 'Mediodía',
    evening: 'Noche',
  },
  moodReminderRows: {
    checkInReminder: 'Recordatorio de registro de ánimo',
    time: 'Hora',
  },
  profileSection: {
    savedOnPhoneOnly:
      'Guardado solo en el teléfono. Inicia sesión o crea una cuenta',
    savedOnPhoneOnly2: 'Guardado solo en el teléfono',
    signInOrCreate: 'Inicia sesión o crea una cuenta',
    firstName: 'Nombre',
    sampleDataNothingIs: 'Datos de ejemplo · no se guarda nada',
    accountAndData: 'Cuenta y datos',
  },
  timeOfDayRow: {
    anHourEarlier: '{{label}}: una hora antes',
    anHourLater: '{{label}}: una hora después',
    hour: '{{label}}: hora',
    minutesEarlier: '{{label}}: {{minuteStep}} minutos antes',
    minutesLater: '{{label}}: {{minuteStep}} minutos después',
    minutes: '{{label}}: minutos',
  },
  settingsPage: {
    settings: 'Ajustes',
  },
  streakReminderRows: {
    streakReminders: 'Recordatorios de racha',
    needsStepsFromWhich:
      'Necesita los pasos de {{healthAppName}}, que están desactivados en Datos de salud',
  },
  timeStepperRow: {
    earlier: '{{label}} más temprano',
    later: '{{label}} más tarde',
  },
  unitsRow: {
    units: 'Unidades',
  },
  waterReminderRows: {
    waterReminder: 'Recordatorio de agua',
    from: 'Desde',
    until: 'Hasta',
    every: 'Cada',
    hours_one: '1 hora',
    hours_other: '{{everyHours}} horas',
  },
  weightReminderRows: {
    weighInReminder: 'Recordatorio de pesaje',
    day: 'Día',
    time: 'Hora',
  },
  appointmentSummary: {
    meals: 'COMIDAS',
    mealDays: 'Días con comidas registradas: {{logged}} de {{days}}',
    calories: '  Unas {{calories}} calorías',
    weight: 'PESO',
    mood: 'ÁNIMO Y ESTRÉS',
    movement: 'MOVIMIENTO Y DESCANSO',
    movementDays: '  Días con movimiento registrado: {{logged}} de {{days}}',
    restDays: '  Días de descanso tomados: {{rest}}',
    ternSummary: 'Resumen de Tern',
    couldntMakeTheSummary: 'No se pudo crear el resumen. Inténtalo de nuevo.',
    shareASummary: 'Compartir un resumen',
    aPlainSummaryOf:
      'Un resumen sencillo de tus comidas y cómo te cayeron, con peso, ánimo y movimiento si los registras. Sigue tus ajustes de visualización y deja fuera las notas que escribiste. Tú eliges a quién se lo envías.',
    last4Weeks: 'Últimas 4 semanas',
    last2Weeks: 'Últimas 2 semanas',
    forADietitianTherapist: 'Para tu nutricionista, terapeuta o médico',
    madeOnThisPhone:
      'Se crea en este teléfono y se envía solo a donde tú elijas. No se sube nada.',
    ternSummaryToDays:
      'Resumen de Tern: {{shortDate}} a {{shortDate2}} ({{span}} días)',
    madeOnMyPhone:
      'Creado en mi teléfono y compartido por mí. Tern es una herramienta de seguimiento, no consejo médico.',
    feeling: ' ({{mealScoreWord}}, sensación: {{mealScoreWord2}})',
    nothingToday: 'nada hoy',
    noWeighIns: '  Sin pesajes',
    moodStress:
      '  {{shortDate}}: ánimo {{mood}}/{{max}} ({{scoreWord}}), estrés {{stress}}/{{max}} ({{scoreWord2}})',
    noCheckIns: '  Sin registros de ánimo',
    digestion: 'DIGESTIÓN',
    digestionDay_one:
      '  {{shortDate}}: {{count}} registro, promedio {{average}}/5 ({{word}})',
    digestionDay_other:
      '  {{shortDate}}: {{count}} registros, promedio {{average}}/5 ({{word}})',
    noDigestion: '  Sin registros',
  },
  consentSection: {
    healthDataConsentNot:
      'Consentimiento de datos de salud, no otorgado. Activar sincronización',
    turnOnSync: 'Activar sincronización',
    yourLogIsOnly:
      'Tu registro solo está en este teléfono. Acepta guardarlo en tu cuenta y sincronizarlo con cada teléfono donde inicies sesión.',
    withdrawConsent: '¿Retirar el consentimiento?',
    ternStopsSyncingAnd:
      'Tern deja de sincronizar y conserva tu registro en este teléfono. Se borra la copia de tu cuenta en el servidor. Tu cuenta y Tern Plus se mantienen, y puedes volver a aceptar más adelante.',
    withdraw: 'Retirar',
    couldntWithdrawConsentPlease:
      'No se pudo retirar el consentimiento. Inténtalo de nuevo.',
    healthDataConsentGiven:
      'Consentimiento de datos de salud, otorgado el {{since}}. Retirar',
    withdrawConsent2: 'Retirar consentimiento',
    youAgreedOnTo:
      'El {{since}} aceptaste guardar tus datos de salud en tu cuenta',
  },
  dataSection: {
    saved: 'Se guardó {{savedAs}}.',
    couldntExportYourData:
      'No se pudieron exportar tus datos. Inténtalo de nuevo.',
    couldntOpenThatFile: 'No se pudo abrir ese archivo. Inténtalo de nuevo.',
    restoreFromThisFile: '¿Restaurar desde este archivo?',
    everythingInTheExport:
      'Todo lo que hay en la exportación se agrega a este teléfono. Lo que ya está aquí se queda, y tus ajustes se reemplazan por los del archivo. Si prefieres empezar de cero desde el archivo, primero borra tus datos.',
    everythingInTheExport2:
      'Todo lo que hay en la exportación se agrega a tu cuenta. Lo que ya está ahí se queda, y tus ajustes también. Si prefieres empezar de cero desde el archivo, primero borra tus datos.',
    restore: 'Restaurar',
    restoredEntries_one: 'Se restauró {{count}} registro.',
    restoredEntries_other: 'Se restauraron {{count}} registros.',
    everythingInThatFile: 'Todo lo de ese archivo ya estaba aquí.',
    couldntRestoreThatFile:
      'No se pudo restaurar ese archivo. No se cambió nada.',
    deleteAllYourData: '¿Borrar todos tus datos?',
    thisErasesYourFood:
      'Esto borra de Tern tu registro de comidas, comidas guardadas, pesajes, agua, movimiento, historial de medicamentos y de ánimo, historial de sueño y de digestión, registros después de comer, notas del día, puntos de ruta, días de descanso y ajustes. No se puede deshacer. Se cerrará tu sesión, y tus datos de acceso se mantienen para que puedas empezar de nuevo.',
    thisErasesYourFood2:
      'Esto borra de Tern tu registro de comidas, comidas guardadas, pesajes, agua, movimiento, historial de medicamentos y de ánimo, historial de sueño y de digestión, registros después de comer, notas del día, puntos de ruta, días de descanso y ajustes. No se puede deshacer. Tern empieza de nuevo.',
    thisErasesYourFood3:
      'Esto borra de este teléfono tu registro de comidas, comidas guardadas, pesajes, agua, movimiento, historial de medicamentos y de ánimo, historial de sueño y de digestión, registros después de comer, notas del día, puntos de ruta, días de descanso y ajustes. No se puede deshacer. Se cerrará tu sesión, y tus datos de acceso se mantienen para que puedas empezar de nuevo.',
    thisErasesYourFood4:
      'Esto borra de este teléfono tu registro de comidas, comidas guardadas, pesajes, agua, movimiento, historial de medicamentos y de ánimo, historial de sueño y de digestión, registros después de comer, notas del día, puntos de ruta, días de descanso y ajustes. No se puede deshacer. Tern empieza de nuevo.',
    delete: 'Borrar',
    couldntDeleteYourData:
      'No se pudieron borrar tus datos. Inténtalo de nuevo.',
    couldntOpenCancelTern:
      'No se pudo abrir {{storeName}}. Cancela Tern Plus desde su página de suscripciones.',
    deleteYourAccount: '¿Borrar tu cuenta?',
    thisPermanentlyDeletesYour:
      'Esto borra para siempre tu cuenta y todos tus datos: tu registro de comidas, comidas guardadas, pesajes, agua, movimiento, historial de medicamentos y de ánimo, historial de sueño y de digestión, registros después de comer, notas del día, puntos de ruta, días de descanso y ajustes. No se puede deshacer.\n\nEsto no cancela Tern Plus. Cancélalo primero en {{store}}, o te seguirán cobrando.',
    thisPermanentlyDeletesYour2:
      'Esto borra para siempre tu cuenta y todos tus datos: tu registro de comidas, comidas guardadas, pesajes, agua, movimiento, historial de medicamentos y de ánimo, historial de sueño y de digestión, registros después de comer, notas del día, puntos de ruta, días de descanso y ajustes. No se puede deshacer.',
    deleteAccount: 'Borrar cuenta',
    open: 'Abrir {{store}}',
    couldntDeleteYourAccount:
      'No se pudo borrar tu cuenta. Inténtalo de nuevo.',
    exportMyData: 'Exportar mis datos',
    saveAFileOf: 'Guarda un archivo con todo, para restaurarlo más adelante',
    saveAFileOf2: 'Guarda un archivo con todo',
    restoreFromAFile: 'Restaurar desde un archivo',
    addBackWhatsIn:
      'Recupera lo que hay en una exportación de Tern. Lo que ya está aquí se queda.',
    addBackWhatsIn2: 'Recupera lo que hay en una exportación de Tern',
    deleteMyData: 'Borrar mis datos',
    eraseEverythingYouveLogged:
      'Borra todo lo que has registrado. Tu cuenta y Tern Plus se mantienen.',
    eraseEverythingOnThis: 'Borra todo lo que hay en este teléfono',
    deleteMyAccount: 'Borrar mi cuenta',
    closeYourAccountAnd: 'Cierra tu cuenta y borra todos tus datos',
  },
  logOutSection: {
    couldntLogOutPlease: 'No se pudo cerrar sesión. Inténtalo de nuevo.',
    notEverythingHasSynced: 'No todo se ha sincronizado',
    changesHaventReachedYour_one:
      '{{count}} cambio aún no llega a tu cuenta. Se queda en este teléfono y se sincroniza cuando vuelvas a iniciar sesión.',
    changesHaventReachedYour_other:
      '{{count}} cambios aún no llegan a tu cuenta. Se quedan en este teléfono y se sincronizan cuando vuelvas a iniciar sesión.',
    logOut: 'Cerrar sesión',
    account: 'Cuenta',
    endThisSessionOn: 'Cierra la sesión en este teléfono',
  },
  plusSection: {
    couldntOpenManageTern:
      'No se pudo abrir {{store}}. Administra Tern Plus desde su página de suscripciones.',
    ternPlusIsOn: 'Tern Plus está activo',
    makeYourAccountTo:
      'Crea tu cuenta para empezar a sincronizar tus datos. Para cambiar de plan o cancelar, ve a {{store}}.',
    makeAccount: 'Crear cuenta',
    open: 'Abrir {{store}}',
    manageTernPlus: 'Administrar Tern Plus',
    changePlanOrCancel:
      'Cambia de plan o cancela en {{store}}. Tus datos se quedan de cualquier forma: si Plus termina, se guardan en este teléfono.',
    ternPlus: 'Tern Plus',
  },
  dataSettings: {
    accountAndData: 'Cuenta y datos',
    yourData: 'Tus datos',
    forAnAppointment: 'Para una consulta',
    exportAndDelete: 'Exportar y borrar',
    healthDataConsent: 'Consentimiento de datos de salud',
    sampleDataIsntStored:
      'Los datos de ejemplo no se guardan, así que no hay nada que exportar.',
  },
  backupFile: {
    ternData: 'Datos de Tern',
    saveYourTernData: 'Guarda tus datos de Tern',
  },
  calorieTargetsRow: {
    calorieMacroTargets: 'Metas de calorías y macros',
    macros: 'Macros',
    off: 'Desactivado',
  },
  foodDisplayRow: {
    foodDisplay: 'Vista de comida',
  },
  foodSettings: {
    food: 'Comida',
    trackFood: 'Registrar comida',
    theFoodTabMeals:
      'La pestaña Comida, las comidas en Hoy y los recordatorios de comidas',
    mealsYouveLoggedAre:
      'Las comidas que registraste se conservan y vuelven si lo activas de nuevo.',
    reminders: 'Recordatorios',
    justANudgeSo:
      'Solo un recordatorio para que no se te pasen las comidas, sin nada que registrar. Como los demás recordatorios, se silencian en los días de descanso.',
    afterMeals: 'Después de comer',
    eachMealOnThe:
      'Cada comida en la página Comida recibe un “¿Qué tal estuvo?” cuando tiene algo registrado. Es solo para que tú lo revises después, y nunca afecta los puntos de ruta.',
    digestion: 'Digestión',
    trackDigestion: 'Registrar digestión',
    rateEachOne: 'Registra cada deposición y valora cómo fue, del 1 al 5',
    digestionNote:
      'Aparece en la página de Comida y en Tendencias, junto a tu fibra. No da waypoints, y al desactivarla se conserva lo registrado.',
  },
  foodDisplay: {
    greekYogurtWithBerries: 'Yogur griego con frutos rojos',
    turkeySandwich: 'Sándwich de pavo',
    grahamCrackers: 'Galletas Graham',
    foodDisplay: 'Vista de comida',
    food: 'Comida',
    friendsFood: 'Comida de tus amigos',
    hideFriendsFood: 'Ocultar comida de amigos',
    hidesTheRecipesFriends:
      'Oculta las recetas que tus amigos comparten en una terna',
    forWhenSeeingWhat: 'Para cuando ver lo que comen tus amigos no te ayuda.',
    processingLabels: 'Etiquetas de procesamiento',
    showProcessingLevel: 'Mostrar nivel de procesamiento',
    colorAndNovaNumber:
      'Color y número NOVA en cada alimento, y una página más en las barras de consumo',
    showNumberAsWell: 'Mostrar el número además del color',
    recommendedReadableWithoutColor:
      'Recomendado — se entiende sin distinguir colores',
    novaIsAFood:
      'NOVA es una escala científica que indica qué tan procesado está un alimento, no qué tan “bueno” es. Desactívala por completo si no te sirve.',
    preview: 'Vista previa',
    calories: 'Calorías',
    showCalorieCounts: 'Mostrar calorías',
    hideIfYoudRather: 'Ocúltalas si prefieres registrar comidas sin números',
    calorieTrackingIsOff:
      'El registro de calorías está desactivado, así que no se muestran calorías. Actívalo en Ajustes → Comida → Metas de calorías y macros.',
    intakeBars: 'Barras de consumo',
    showIntakeBars: 'Mostrar barras de consumo',
    nutrientTotalsAtThe: 'Totales de nutrientes arriba de la página Comida.',
    yourProcessingLevelSplit:
      'Tu reparto por nivel de procesamiento arriba de la página Comida.',
    ternNeverShowsExercise:
      'Tern nunca muestra el ejercicio como una forma de “recuperar” calorías, y no te avisa por pasarte de una meta.',
  },
  intakeBarsNote: {
    barsNeverTurnRed: 'Las barras nunca se ponen rojas ni te advierten.',
    calorieZone: 'zona de calorías',
    proteinMinimum: 'mínimo de proteína',
    setYourUnderSettings:
      '{{plain}} Ajusta tu {{join}} en Ajustes → Comida → Metas de calorías y macros.',
  },
  healthData: {
    healthData: 'Datos de salud',
    settings: 'Ajustes',
    lastSynced: 'Última sincronización: {{loggedAt}}',
    connected: 'Conectado',
    notConnected: 'Sin conectar',
    notInstalled: '{{healthApp}} no está instalado',
    needsUpdate: '{{healthApp}} necesita una actualización',
    notAvailableOnThis: 'No disponible en este teléfono',
    connectButton: 'Conectar',
    install: 'Instalar',
    update: 'Actualizar',
    connect: 'Conectar {{healthApp}}',
    installApp: 'Instalar {{healthApp}}',
    updateApp: 'Actualizar {{healthApp}}',
    installNote:
      'Tern lee tus pasos y entrenamientos a través de {{healthApp}}. Instálalo desde Google Play y luego vuelve aquí para conectarlo.',
    updateNote:
      'Esta versión de {{healthApp}} es demasiado antigua para que Tern la lea. Actualízala desde Google Play y luego vuelve aquí.',
    withoutStepsMovementYou:
      'Sin pasos, el movimiento que registras es lo que convierte un día en día de meta.',
    noStepsTurnOn:
      '¿No tienes pasos? Activa el movimiento en Pasos y actividad para que tus entrenamientos registrados cuenten para tu meta.',
    whatTernReads: 'Lo que Tern lee',
    steps: 'Pasos',
    workouts: 'Entrenamientos',
    stepsOff: 'Desactivado. Los pasos que registras a mano siguen contando',
    sleep: 'Sueño',
    sleepOff: 'Desactivado. Las noches que registras a mano siguen contando',
    sleepWeek_one: '{{count}} noche en la última semana',
    sleepWeek_other: '{{count}} noches en la última semana',
    noSleepWeek: 'Ninguna en la última semana',
    sleepReadError: 'No se pudo leer el sueño: {{error}}',
    workoutsOff:
      'Desactivado. El movimiento que registras a mano sigue contando',
    needsPermission: 'Tern todavía no puede leerlos',
    allowAccess: 'Permitir acceso',
    stepsWeek: '{{steps}} al día en la última semana',
    stepsToday: '{{steps}} hasta ahora hoy',
    noStepsWeek: 'No se leyó nada de {{healthApp}} en la última semana',
    noStepsWeekIos:
      'No se leyó nada en la última semana. Si Tern no tiene acceso, activa Pasos en {{healthAccessPath}}',
    openSettings: 'Abrir Ajustes',
    workoutsWeek_one:
      '{{count}} entrenamiento en la última semana, solo lectura',
    workoutsWeek_other:
      '{{count}} entrenamientos en la última semana, solo lectura',
    noWorkoutsWeek: 'Ninguno en la última semana',
    workoutsNeedMovement: 'Cuentan como movimiento cuando lo activas',
    turnOnMovement: 'Activar el movimiento',
    syncNow: 'Sincronizar ahora',
    synced: 'Sincronizado.',
    couldntSync: 'No se pudo sincronizar. Inténtalo de nuevo.',
    notConnectedYet:
      'Sincronizado. Algunos datos aún no tienen permiso: toca Permitir acceso debajo.',
    openApp: 'Abrir {{healthApp}}',
    refusedSteps:
      '{{healthApp}} no permitió los pasos. Toca Abrir {{healthApp}} para activar Pasos para Tern.',
    refusedSleep:
      '{{healthApp}} no permitió el sueño. Toca Abrir {{healthApp}} para activar Sueño para Tern.',
    refusedWorkouts:
      '{{healthApp}} no permitió los entrenamientos. Toca Abrir {{healthApp}} para activar Ejercicio para Tern.',
    ternOnlyReadsYour:
      'Tern solo lee tus pasos, y tus entrenamientos cuando el movimiento está activado, y nunca comparte tus datos de salud con nadie. Para desconectarlo, quita el acceso de Tern en {{healthAccessPath}}; todo lo que registraste se queda.',
  },
  medication: {
    stopTracking: '¿Dejar de registrar {{name}}?',
    itsHistoryIsRemoved: 'Su historial también se borra. No se puede deshacer.',
    medication: 'Medicamentos',
    settings: 'Ajustes',
    optionalTernOnlyKeeps:
      'Opcional. Tern solo guarda si tomaste cada uno, nada sobre dosis ni motivos. Toca un medicamento en Hoy para marcarlo como tomado. ¿Tomas alguno más de una vez al día? Agrégalo otra vez por cada toma.',
    addAnother: 'Agregar otro',
    addAMedication: 'Agregar un medicamento',
    nameEGVitamin: 'Nombre, p. ej. Vitamina D',
    medicationName: 'Nombre del medicamento',
    youreTrackingTheMost:
      'Ya registras el máximo que Tern admite ({{maxCount}}).',
    nameOf: 'Nombre de {{name}}',
    takeIt: 'Se toma',
    daily: 'A diario',
    weekly: 'Cada semana',
    day: 'Día',
    due: 'Hora',
    remindMe: 'Recordarme',
    at: '{{weekdayPlural}} a las {{minutes}}',
    everyDayAt: 'Todos los días a las {{minutes}}',
    noReminder: 'Sin recordatorio',
    stopTracking2: 'Dejar de registrar',
  },
  activitySummary: {
    restDays_one: '{{count}} día de descanso',
    restDays_other: '{{count}} días de descanso',
    noRestDays: 'sin días de descanso',
    steps: '{{stepGoal}} pasos',
    movementOn: 'movimiento activado',
  },
  dataSummary: {
    exportRestoreOrDelete: 'exportar, restaurar o borrar',
    exportOrDelete: 'exportar o borrar',
    synced: 'Sincronizado · {{does}}',
    onThisPhone: 'En este teléfono · {{does}}',
  },
  foodSummary: {
    remindersToEat: 'Recordatorios para comer',
    off: 'Desactivado',
    cal: '{{calorieTarget}} cal',
    macros: 'Macros {{macros}}',
    caloriesOff: 'Calorías desactivadas',
  },
  medicationSummary: {
    tracked: '{{medications}} con seguimiento',
    optional: 'Opcional',
  },
  sleepSummary: {
    off: 'Desactivado',
    fromHealth: 'De {{healthApp}}',
    byHand: 'Registrado a mano',
  },
  sleepSettings: {
    sleep: 'Sueño',
    trackSleep: 'Registrar el sueño',
    fromHealthOrHand:
      'De {{healthApp}}, o registrado a mano. No da puntos; está ahí para revisarlo.',
    byHand: 'Registrado a mano. No da puntos; está ahí para revisarlo.',
    healthData: 'Datos de salud',
    readingFrom: 'Leyendo el sueño de {{healthApp}}',
    notReadingFrom: 'Sin leer el sueño de {{healthApp}}',
  },
  moodSummary: {
    dailyCheckIn: 'Registro de ánimo diario',
    off: 'Desactivado',
  },
  notesSummary: {
    onToday: 'En Hoy',
    off: 'Desactivado',
  },
  plusSummary: {
    syncedToYourAccount: 'Sincronizado con tu cuenta',
    keptOnThisPhone: 'Guardado en este teléfono',
    ternPlusIsOn: 'Tern Plus está activo · crea tu cuenta',
    learnAboutTernPlus: 'Conoce Tern Plus',
    renewTernPlusTo: 'Renueva Tern Plus para volver a sincronizar',
    couldntCheckTernPlus: 'No se pudo comprobar Tern Plus en este momento',
    ternPlusIncludedWith: 'Tern Plus · incluido con tu cuenta',
    ternPlusSupporter: 'Tern Plus Supporter',
    ternPlus: 'Tern Plus',
    thankYouForSupporting:
      'Gracias por apoyar a Tern. Elige el color de tu estela en Viaje, debajo del mapa. ',
    renews: '{{name}} · se renueva el {{date}}',
    untilWontRenew: '{{name}} hasta el {{date}} · no se renovará',
    changePlanOrCancel:
      '{{thanks}}Cambia de plan o cancela en {{store}}. Si Plus termina, tus datos se guardan en este teléfono.',
  },
  settingsSummary: {
    on: '{{reminders}} activos',
    off: 'Desactivado',
    stepsWord: 'pasos',
    workoutsWord: 'entrenamientos',
    sleepWord: 'sueño',
    notReadingAnything: 'No lee nada',
    notConnected: 'Sin conectar',
    notInstalled: 'No instalado',
    needsUpdate: 'Necesita una actualización',
    notAvailable: 'No disponible en este teléfono',
  },
  waterSummary: {
    aDay: '{{volume}} al día',
    off: 'Desactivado',
  },
  weightSummary: {
    off: 'Desactivado',
    daily: 'Diario',
    weekly: 'Semanal',
    goal: '{{how}} · meta {{weight}}',
  },
  moodSettingsRows: {
    trackMoodAndStress: 'Registrar ánimo y estrés',
    aQuickDailyCheck: 'Un registro de ánimo rápido cada día, desde Hoy',
  },
  moodSettings: {
    moodAndStress: 'Ánimo y estrés',
    reminder: 'Recordatorio',
  },
  notesSettings: {
    notes: 'Notas',
    aFewWordsAbout: 'Unas palabras sobre tu día, desde Hoy',
    turningNotesOffHides:
      'Al desactivar las notas, se ocultan de Hoy y Tendencias. Las notas que escribiste se conservan y vuelven si las activas de nuevo.',
  },
  remindersSettings: {
    meals: 'Comidas',
    isntTracked: '{{what}}: sin seguimiento',
    turnItOnTo: 'Actívalo para configurar este recordatorio',
    reminders: 'Recordatorios',
    streak: 'Racha',
    weighIn: 'Pesaje',
    weight: 'Peso',
    water: 'Agua',
    moodCheckIn: 'Registro de ánimo',
    moodAndStress: 'Ánimo y estrés',
    aReminderStaysQuiet:
      'Un recordatorio no suena si ya hiciste hoy lo que te recuerda: registrar todas las comidas, pesarte, llegar a tu meta de agua, registrar tu ánimo o tomar un medicamento.',
  },
  restDays: {
    restDays: 'Días de descanso',
    arcticTernsStopFor:
      'Los charranes árticos se detienen semanas enteras a mitad de la migración para descansar y reponer fuerzas. Aquí los días de descanso funcionan igual: son parte de la ruta, no un desvío.',
    allowance: 'Cupo',
    restDaysPerWeek: 'Días de descanso por semana',
    unusedOnesDontCarry: 'Los que no uses no se acumulan',
    autoDetect: 'Detección automática',
    countAPastDay:
      'Cuenta como descanso un día pasado en que no llegaste a tu meta, dentro de tu cupo',
    whatARestDay: 'Qué hace un día de descanso',
    keepsYourStreak: 'Mantiene tu racha',
    theCountHoldsIt: 'La cuenta se mantiene; no aumenta',
    earns10Waypoints: 'Da 10 puntos de ruta',
    restingCountsAsShowing:
      'Descansar cuenta como estar presente. Sigue siendo un día de descanso aunque llegues a tu meta de pasos o de movimiento, y también recibes los puntos de ruta de la meta.',
    restingCountsAsShowing2:
      'Descansar cuenta como estar presente. Sigue siendo un día de descanso aunque llegues a tu meta de pasos, y también recibes los puntos de ruta de la meta.',
    showsInDriftwood: 'Se ve en color madera',
    distinctFromADay:
      'Se distingue de un día por debajo de tu meta en tus gráficas',
    streakFreezes: 'Protectores de racha',
    noFreezesRightNow: 'No hay protectores por ahora',
    freezesReady_one: '{{count}} protector listo',
    freezesReady_other: '{{count}} protectores listos',
    heldForTheNext: 'Se guarda para el próximo día que rompería tu racha',
    earnOneEveryDays: 'Recibes uno cada {{every}} días',
    forEveryDaysIn:
      'Por cada {{every}} días seguidos en que llegas a tu meta. Puedes tener hasta {{max}}.',
    usedForYou: 'Se usan automáticamente',
    missADayAnd:
      'Si te saltas un día, un protector lo cubre y tu racha sigue. Los días cubiertos se ven en azul.',
    whenRestDaysRun: 'Cuando se acaban los días de descanso',
    runningOutOfRest:
      'Quedarte sin días de descanso nunca borra tus puntos de ruta ni tu historial. Tu racha simplemente vuelve a empezar, salvo que un protector cubra el día.',
  },
  settings: {
    settings: 'Ajustes',
    tracking: 'Seguimiento',
    stepsAndActivity: 'Pasos y actividad',
    food: 'Comida',
    weight: 'Peso',
    water: 'Agua',
    moodAndStress: 'Ánimo y estrés',
    sleep: 'Sueño',
    notes: 'Notas',
    medication: 'Medicamentos',
    app: 'App',
    reminders: 'Recordatorios',
    healthData: 'Datos de salud',
    yourData: 'Tus datos',
    aboutTern: 'Acerca de Tern',
    nutritionDataFromOpen:
      'Datos nutricionales de Open Food Facts, usados bajo la Open Database License, y de USDA FoodData Central.',
  },
  stepGoal: {
    stepGoal: 'Meta de pasos',
    basedOnYourHistory: 'Según tu historial',
    steps: '{{average}} pasos',
    /** `{{steps}}` is `steps`, in bold. */
    history:
      'Promediaste {{steps}} en los últimos {{days}} días con datos de pasos, y llegaste a tu meta en {{goalDays}} de ellos.',
    historyWithMovement:
      'Promediaste {{steps}} en los últimos {{days}} días con datos de pasos, y llegaste a tu meta en {{goalDays}} de ellos, más {{movedDays}} días de meta gracias al movimiento.',
    onceTernHasA:
      'Cuando Tern tenga algunos días de pasos, tu historial aparecerá aquí.',
    adjusting: 'Ajustar',
    suggestAdjustments: 'Sugerir ajustes',
    ternCanSuggestA:
      'Tern puede sugerirte una meta nueva según tus pasos de los últimos 30 días',
    mostDaysLandBelow:
      'La mayoría de los días quedan por debajo de {{stepGoal}}. Una meta de {{suggestion}} podría sentirse más alcanzable.',
    youveReachedYourGoal:
      'Últimamente llegas a tu meta casi todos los días. {{suggestion}} está ahí si quieres un poco más. Quedarte donde estás también está bien.',
    use: 'Usar {{suggestion}}',
    changingYourGoalNever:
      'Cambiar tu meta nunca cambia los días pasados. Elige una que puedas alcanzar la mayoría de los días.',
  },
  caloriesTab: {
    yourMacroPercentagesStay:
      'Tus porcentajes de macros se mantienen al cambiar las calorías.',
    targetZone: 'Zona objetivo',
    low: 'Mínimo',
    high: 'Máximo',
    theRangeShownOn:
      'El rango que se muestra en tus barras de consumo. Empieza alrededor de tu meta de calorías, y puedes ajustarlo a tu gusto.',
  },
  adaptiveTargetCard: {
    adaptiveTarget: 'Meta adaptativa',
    adaptMyTarget: 'Adaptar mi meta',
    learnsHowMuchEnergy:
      'Aprende cuánta energía gastas a partir de tu registro y tu tendencia de peso',
    needsWeightTracked: 'Requiere registrar el peso',
    aimingTo: 'Quiero',
    workingItOut: 'Calculando…',
    learningYourEnergyUse: 'Aprendiendo cuánta energía gastas',
    ofDaysLoggedOf:
      '{{loggedDays}} de {{neededDays}} días registrados · {{weighIns}} de {{neededWeighIns}} pesajes, en los últimos {{windowDays}} días',
    untilThenYourTarget: 'Mientras tanto, tu meta se queda como la pusiste.',
    youUseAboutA: 'Gastas unas {{kcal}} al día',
    lastDaysLoggedA:
      'Últimos {{windowDays}} días: registraste {{meanIntake}} al día en promedio, y tu tendencia de peso se mantuvo estable. Probablemente entre {{low}} y {{high}}.',
    lastDaysLoggedA2:
      'Últimos {{windowDays}} días: registraste {{meanIntake}} al día en promedio, y tu tendencia de peso bajó {{weight}}. Probablemente entre {{low}} y {{high}}.',
    lastDaysLoggedA3:
      'Últimos {{windowDays}} días: registraste {{meanIntake}} al día en promedio, y tu tendencia de peso subió {{weight}}. Probablemente entre {{low}} y {{high}}.',
    suggestedTarget: 'Meta sugerida: {{suggestion}}',
    use: 'Usar {{suggestion}}',
    yourTargetFitsYour: 'Por ahora, tu meta va bien con tu objetivo.',
    howThisWorks: 'Cómo funciona',
    suggestionsChangeYourTarget:
      'Las sugerencias cambian tu meta como máximo 100 por semana y nunca se aplican solas. El ejercicio ya está incluido, así que los entrenamientos nunca suman calorías por sí solos.',
    howTheAdaptiveTarget: 'Cómo funciona la meta adaptativa',
    ternComparesWhatYouve:
      'Tern compara lo que registraste en los últimos {{windowDays}} días con cómo cambió tu tendencia de peso, para calcular cuánto gastas en realidad.',
    thatIncludesEverythingYou:
      'Eso incluye todo lo que haces, desde entrenar hasta caminar, así que suele ser más preciso que una estimación de cualquier actividad por separado.',
    itNeedsFullyLogged:
      'Necesita {{minLoggedDays}} días completamente registrados de los últimos {{windowDays}}, y al menos {{minWeighIns}} pesajes. Los días sin registros se omiten. Nunca sugiere menos de 1200, ni perder más del 1% de tu peso por semana.',
  },
  macrosTab: {
    intakeBars: 'Barras de consumo',
    proteinAsAMinimum: 'Proteína como mínimo',
    somethingToReachNot: 'Algo que alcanzar, no un límite',
    fiber: 'Fibra',
    includeFiber: 'Incluir fibra',
    gramsTowardAMinimum: 'Gramos al día hacia un mínimo, nunca un límite',
    dailyMinimum: 'Mínimo diario',
    grams: '{{grams}} g',
    lowerTheMinimum: 'Bajar el mínimo de fibra',
    raiseTheMinimum: 'Subir el mínimo de fibra',
    followMyCalorieTarget: 'Seguir mi meta de calorías',
    fromYourCalorieTarget:
      'Según tu meta de calorías: {{grams}} g de fibra por cada {{calories}} calorías. Si lo cambias, se queda donde lo pongas.',
    useTheGuideline: 'Usar la recomendación habitual',
    fromTheGuideline:
      'La recomendación habitual, {{grams}} g de fibra por cada {{calories}} calorías, en un día de {{target}} calorías. Si lo cambias, se queda donde lo pongas.',
  },
  targets: {
    calories: 'Calorías',
    macros: 'Macros',
    targets: 'Metas',
    trackCalories: 'Registrar calorías',
    aDailyCalorieTarget: 'Una meta diaria de calorías y el conteo de calorías',
    trackMacros: 'Registrar macros',
    proteinCarbAndFat: 'Metas de proteína, carbohidratos y grasa',
    targetsAreAReference:
      'Las metas son un punto de referencia, no un límite. Tern no te avisa si te pasas, y pasarte nunca afecta tu racha ni tus puntos de ruta.',
    mealsStillLogCalories:
      'Tern sigue registrando las calorías y macros de tus comidas en segundo plano; solo que no se muestran como meta.',
  },
  waterSettingsRows: {
    trackWater: 'Registrar agua',
    logDrinksFromToday: 'Registra bebidas desde Hoy o la pestaña Comida',
    logDrinksFromToday2: 'Registra bebidas desde Hoy',
    dailyGoal: 'Meta diaria',
  },
  waterSettings: {
    water: 'Agua',
    reminder: 'Recordatorio',
  },
  weighInFrequencyRow: {
    howOften: 'Con qué frecuencia',
    todayAsksForA: 'En Hoy se te pide el peso cada día',
    todayAsksOnceA: 'En Hoy se te pide una vez por semana',
    daily: 'Diario',
    weekly: 'Semanal',
  },
  weightSettingsRows: {
    trackWeight: 'Registrar peso',
    todayAsksYouTo: 'En Hoy se te pide el pesaje',
    goalWeight: 'Peso meta',
    optionalNoGoalLine: 'Opcional. Sin una meta, no se muestra la línea',
    shownAsALine: 'Se muestra como una línea en tu tendencia',
    setAGoal: 'Fijar una meta',
    removeGoalWeight: 'Quitar peso meta',
  },
  weightSettings: {
    weight: 'Peso',
    reminder: 'Recordatorio',
  },
};
