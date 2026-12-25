import type { journey as en } from '../en/journey';
import type { Messages } from '../messages';

export const journey: Messages<typeof en> = {
  journeyMap: {
    globe: 'Globo',
    next: 'Siguiente: {{name}}',
    mapOfTheMigration: 'Mapa de la migración. Rumbo a {{name}}',
    mapOfTheMigration2: 'Mapa de la migración',
    showsTheNameOf:
      'Muestra el nombre de la parada más cercana. Usa las acciones Acercar y Alejar para hacer zoom.',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    zoomToTheTern: 'Acercar al charrán',
    showTheWholeRoute: 'Ver toda la ruta',
    flatMap: 'Mapa plano',
  },
  sendPostcard: {
    sendAPostcard: 'Enviar una postal',
    sending: 'Enviando…',
    postcardSent: 'Postal enviada',
    couldntSendItTry: 'No se pudo enviar. Inténtalo de nuevo',
    postcardSentTo: 'Postal enviada a {{name}}',
    sendAPostcardFrom: 'Envía a {{name}} una postal desde {{name2}}',
  },
  ternaryCard: {
    makeAnAccount: 'Tienes Plus. Crea una cuenta para volar con amigos.',
    ternariesShareABird: 'Unos amigos, un ave compartida',
    withTernPlus: 'Viene con Tern Plus',
    hide: 'Ocultar',
    you: 'tú',
    flyWithFriends: 'Vuela con amigos',
    startOrJoinA: 'Crea una terna o únete a una',
    aFewFriendsOne: 'Unos cuantos amigos, un ave compartida',
    yourTernary: 'Tu terna',
    yourTernaryIsHidden: 'Tu terna está oculta',
    showItOnJourney: 'Mostrarla otra vez en Viaje',
    yourTernary2: 'Tu terna',
    flyingToday: 'Hoy en vuelo: {{names}}',
    yourSharedBird: 'Tu ave compartida',
    fishForYou_one: '{{count}} pez para ti',
    fishForYou_other: '{{count}} peces para ti',
  },
  trailLink: {
    chooseYourTrailColor: 'Elige el color de tu estela',
  },
  destination: {
    couldntOpenWikimediaCommons: 'No se pudo abrir Wikimedia Commons.',
    photoOf: 'Foto de {{name}}',
    photoByOpensWikimedia:
      'Foto de {{author}}, {{license}}. Abre Wikimedia Commons',
    photo: 'Foto: {{author}} · {{license}}',
    reached: 'Llegaste el {{shortDate}}',
    reached2: 'Ya llegaste',
    migration: 'Migración {{lap}}',
    aboutThisStop: 'Sobre esta parada',
  },
  journey: {
    migration: 'Migración {{lap}}',
    since: 'Desde {{monthName}}',
    yourRoute: 'Tu ruta',
    journey: 'Viaje',
    waypointsEarnedOnDays_one:
      '{{waypoints}} puntos de ruta, ganados en {{count}} día',
    waypointsEarnedOnDays_other:
      '{{waypoints}} puntos de ruta, ganados en {{count}} días',
    explainsWaypointsAndHow:
      'Explica los puntos de ruta y cómo se cuentan los días',
    waypointsEarnedOnDays2_one: 'puntos de ruta · ganados en {{count}} día',
    waypointsEarnedOnDays2_other: 'puntos de ruta · ganados en {{count}} días',
    nextMilestone: 'Próximo hito',
    toGo: 'Faltan {{waypoints}}',
    whereTheRouteComes: 'De dónde viene la ruta',
    stops: 'Paradas',
    next: 'Siguiente · {{waypoints}}',
    howWaypointsAreEarned: 'Cómo se ganan los puntos de ruta',
  },
  routeStrip: {
    theRouteSoFar: 'La ruta hasta ahora',
  },
  milestone: {
    milestoneReachedMigration: 'Hito alcanzado · Migración {{lap}}',
    milestoneReached: 'Hito alcanzado',
    waypointsDaysOfShowing_one:
      '{{waypoints}} puntos de ruta · {{count}} día de estar presente',
    waypointsDaysOfShowing_other:
      '{{waypoints}} puntos de ruta · {{count}} días de estar presente',
    waypoints: '{{waypoints}} puntos de ruta',
    nextStop: 'Próxima parada',
    toGo: '{{name}} · faltan {{waypoints}}',
  },
  flockLooks: {
    white: 'Blanco',
    mint: 'Menta',
    gold: 'Dorado',
    salmon: 'Salmón',
    lavender: 'Lavanda',
    sky: 'Cielo',
    lime: 'Lima',
    steel: 'Acero',
    terns: {
      white: 'Charrán blanco',
      mint: 'Charrán menta',
      gold: 'Charrán dorado',
      salmon: 'Charrán salmón',
      lavender: 'Charrán lavanda',
      sky: 'Charrán cielo',
      lime: 'Charrán lima',
      steel: 'Charrán acero',
    },
  },
  journeyTips: {
    seeTheWholeRoute: 'Mira toda la ruta.',
    tapHereOrDouble:
      'Toca aquí, o toca dos veces el mapa, para alejar. Hazlo otra vez para volver a tu charrán.',
    flatMapOrGlobe: 'Mapa plano o globo.',
    switchHowTheAtlantic:
      'Cambia cómo se dibuja el Atlántico. Tern recuerda lo que elijas.',
    tapAStopTo: 'Toca una parada para ver dónde está.',
    itsNameShowsOn:
      'Su nombre aparece en el mapa. Pellizca para acercar y arrastra para recorrerlo.',
  },
  waypointSummary: {
    checkInLine: 'Registro de ánimo',
    weighIn: 'Pesaje',
    goalDay: 'Día de meta',
    allMealsLogged: 'Todas las comidas registradas',
    waterGoal: 'Meta de agua',
    movement: 'Movimiento',
    medication: 'Medicamentos',
    restDay: 'Día de descanso',
    streakBonus: 'Bono de racha',
    arrivedTogether: 'Llegada en grupo',
    and: '{{names}} y {{last}}',
    log: 'Registrar {{name}}',
    checkIn: 'Registrar ánimo',
    dailyGoal: 'Meta diaria',
    logMovement: 'Registrar movimiento',
    greenland: 'Groenlandia',
  },
  routeInfo: {
    couldntOpenThePaper: 'No se pudo abrir el artículo.',
    aRealTernsRoute: 'La ruta de un charrán real',
    stops: '{{stops}} paradas · {{km}}',
    whereItComesFrom: 'De dónde viene',
    in2007ScientistsFitted:
      'En 2007, un equipo científico colocó pequeños rastreadores a charranes árticos que anidaban en el noreste de Groenlandia y los siguió durante un año entero. Tu charrán vuela la ruta que ellos hicieron.',
    eachPartOfThe:
      'Cada tramo del viaje mide lo que volaron en promedio las aves rastreadas: {{km}} hacia el sur, {{km2}} a lo largo del hielo antártico durante el verano austral y {{km3}} de regreso a casa.',
    eachWaypointCarriesYour:
      'Cada punto de ruta lleva a tu charrán {{kmPerWaypoint}} km, así que, estando presente con normalidad, das la vuelta en más o menos un año, como el ave.',
    theStopsAreReal:
      'Las paradas son lugares reales en las rutas rastreadas o junto a ellas. Los charranes pasan junto a la mayoría sin posarse.',
    sources: 'Fuentes',
    opensThePaper: '{{cite}}: {{title}}. Abre el artículo',
  },
  aboutTernary: {
    /** `{{link}}` is `turnThatOn`. */
    resting: 'Que estás descansando, si {{link}}',
    /** `{{link}}` is `flyPrivatelyInTernary`. */
    offTheMap:
      '¿Prefieres no aparecer en el mapa? Activa {{link}}. Puedes tomarte un descanso o salir cuando quieras y conservar todos tus puntos de ruta. Todas las personas de una terna tienen Tern Plus, y solo puedes estar en una a la vez.',
    howDoesItWork: '¿Cómo funciona?',
    whatYouCanDo: 'Lo que pueden hacer en grupo',
    flyOneBirdTogether: 'Volar un ave en grupo',
    eachDayYouShow:
      'Cada día que estás presente, descanses o no, tu ave compartida vuela más lejos.',
    whenYourSharedBird:
      'Cuando tu ave compartida llega a una parada nueva, ¡cada quien recibe {{arrivalPoints}} puntos de ruta!',
    sendFish: 'Enviar peces',
    sendEachOtherUp:
      'Envíense hasta {{maxFishPerDay}} peces al día, para darse ánimo mientras avanzan hacia sus metas.',
    sendPostcards: 'Enviar postales',
    whenYourOwnBird:
      'Cuando tu propia ave llega a una parada nueva, envía una postal del lugar al que llegaste.',
    swapMeals: 'Intercambiar comidas',
    shareYourSavedMeals:
      'Comparte tus comidas guardadas con las personas de tu terna. Las recetas van con sus cantidades.',
    saveAFriendsMeal:
      'Guarda la comida de alguien de tu terna entre las tuyas, lista para registrar sin calcular cantidades.',
    whatFriendsCanSee: 'Lo que tus amigos pueden ver',
    thatYouShowedUp: 'Que estuviste presente hoy',
    turnThatOn: 'lo activas',
    theFishPostcardsAnd: 'Los peces, postales y comidas que envías',
    whatFriendsNeverSee: 'Lo que tus amigos nunca ven',
    whatYouEatOr: 'Lo que comes o pesas',
    howMuchYouWalk: 'Cuánto caminas o haces ejercicio',
    yourStreakOrHow:
      'Tu racha, o cuánto ha volado tu propia ave (salvo las postales que decidas enviar)',
    caloriesOrNutritionIn:
      'Las calorías o los nutrientes de las comidas que compartes, o cuánto comiste',
    flyPrivatelyInTernary: 'Volar en privado en Ajustes de la terna',
  },
  settingsLink: {
    opensTernarySettings: 'Abre Ajustes de la terna',
  },
  bringFish: {
    bringSomeoneAFish: 'Llévale un pez a alguien',
    onceFriendsJoinYou:
      'Cuando tus amigos se unan, aquí podrás llevarles un pez.',
    aFishWaitsIn:
      'El pez espera en el pico de su charrán hasta que vuelva a abrir Tern. Hoy puedes llevar {{left}} más.',
    thatsAllTheFish:
      'Ya llevaste todos los peces de hoy. Mañana puedes llevar más.',
  },
  fishGift: {
    ternsBringEachOther:
      'Los charranes se regalan peces para demostrarse cariño.',
  },
  friendTile: {
    bringAFish: 'Llevarle un pez a {{name}}',
    brought: 'llevado',
    youBroughtThemA: 'Hoy le llevaste un pez',
    youBroughtThemFish: 'Hoy le llevaste {{n}} peces',
  },
  useBringFish: {
    youBroughtAFish: 'Le llevaste un pez a {{name}}.',
    couldntBringThatFish:
      'No se pudo llevar ese pez ahora. Inténtalo de nuevo.',
  },
  fishBySender: {
    broughtYouAFish: '{{fromName}} te trajo un pez',
    broughtYouFish: '{{fromName}} te trajo {{fish}} peces',
  },
  flockMap: {
    you: 'Tú',
    yourSharedBirdLast:
      'Tu ave compartida. Su última parada fue {{name}}. Quien esté presente hoy vuela a su lado.',
    yourSharedBirdOn:
      'Tu ave compartida, de camino a la primera parada. Quien esté presente hoy vuela a su lado.',
    onlyYouSeeYour: ' Solo tú ves tu propia ave.',
  },
  hiddenRow: {
    hidden: 'En privado',
    stopFlyingPrivately: '¿Dejar de volar en privado?',
    friendsWillSeeYou:
      'Tus amigos te verán en el mapa y en «Hoy en vuelo» los días que estés presente.',
    unhideMe: 'Mostrarme',
    couldntSaveThatJust: 'No se pudo guardar ahora. Inténtalo de nuevo.',
    you: 'Tú',
    friendsDontSeeYou: 'Tus amigos no te ven. Toca para mostrarte',
  },
  inviteCard: {
    inviteYourFriends: 'Invita a tus amigos',
    itsJustYouIn:
      'Por ahora solo estás tú en {{name}}. Envía tu código a tus amigos y podrán unirse desde Viaje.',
    inviteCode: 'Código de invitación {{split}}',
    shareInvite: 'Compartir invitación',
  },
  lookCell: {
    aFriendFliesIt: '{{name}}, ya lo vuela alguien de tu terna',
  },
  ternaryIntro: {
    whatsATernary: '¿Qué es una terna?',
    accountabilityBuddiesWithoutSharing:
      'Compañía para mantener el rumbo, sin compartir los detalles. Tus amigos ven que estuviste presente, nunca lo que comiste, pesaste o caminaste.',
    carryOneSharedBird: 'Lleven un ave compartida cada vez más lejos',
    cheerEachOtherOn: 'Dense ánimo con peces y postales',
    swapRecipesReadyTo: 'Intercambien recetas, listas para registrar',
    howDoesItWork: '¿Cómo funciona?',
    whatYouCanDo: 'Lo que pueden hacer en grupo y lo que ven tus amigos',
    startATernary: 'Crear una terna',
    joinWithACode: 'Unirme con un código',
    everyoneInATernary:
      'Todas las personas de una terna tienen Tern Plus, y cualquiera puede salir cuando quiera.',
  },
  youFields: {
    yourName: 'Tu nombre',
    yourBird: 'Tu ave · ',
    howYouFlyOn:
      'Cómo vuelas en el mapa. Las aves en gris ya las vuelan tus amigos; puedes cambiar la tuya después.',
    howYouFlyOn2:
      'Cómo vuelas en el mapa. Si alguien de tu terna ya la vuela, recibirás la siguiente libre; puedes cambiarla después.',
  },
  useInvite: {
    flyWithMeIn:
      'Vuela conmigo en Tern: únete a mi terna “{{name}}” aquí: {{joinLinkFor}} (o ingresa el código {{inviteCode}}).',
  },
  needsPlus: {
    notSyncing:
      'Tienes Tern Plus, pero este registro se queda en este teléfono, así que todavía no puede unirse a una terna.',
    makeAccount: 'Crea tu cuenta',
    ternariesComeWithTern: 'Las ternas vienen con Tern Plus',
    friendsFlyTogetherThrough:
      'Los amigos vuelan en grupo a través del servidor de Tern, así que todas las personas de una terna tienen una cuenta con Tern Plus. Tu invitación queda guardada y, cuando tengas tu cuenta, volverás directo aquí para unirte.',
    friendsFlyTogetherThrough2:
      'Los amigos vuelan en grupo a través del servidor de Tern, así que todas las personas de una terna tienen una cuenta con Tern Plus.',
    inviteCode: 'Código de invitación {{split}}',
    renewTernPlus: 'Renovar Tern Plus',
    getTernPlus: 'Obtener Tern Plus',
  },
  joinTernary: {
    noTernaryHasThat:
      'Ninguna terna tiene ese código. Confírmalo con quien te lo envió.',
    thatTernaryIsFull: 'Esa terna está completa.',
    youreAlreadyInA: 'Ya estás en una terna.',
    inviteCodesAreLetters:
      'Los códigos de invitación tienen {{inviteLength}} letras y números.',
    addYourName: 'Agrega tu nombre.',
    couldntReachTernJust:
      'No se pudo conectar con Tern ahora. Inténtalo de nuevo.',
    joinATernary: 'Unirme a una terna',
    inviteCode: 'Código de invitación',
    askWhoeverStartedThe: 'Pídele el código a quien creó la terna.',
    join: 'Unirme',
  },
  postcardCard: {
    youSentThis: 'Enviada por ti',
    from: 'De {{fromName}}',
    greetingsFrom: 'Saludos desde',
    postcardYouSentGreetings: 'Postal que enviaste: saludos desde {{name}}',
    postcardFromGreetingsFrom: 'Postal de {{fromName}}: saludos desde {{name}}',
    opensThePostcard: 'Abre la postal',
    tapToOpen: 'Toca para abrir',
  },
  postmarkStamp: {
    postmark: 'Matasellos: {{place}}',
  },
  stamp: {
    stampTheSendersTern: 'Sello: el charrán de quien la envía',
  },
  postcardBack: {
    postCard: 'Tarjeta postal',
    to: 'Para: {{to}}',
  },
  postcardFront: {
    greetingsFrom: 'Saludos desde',
    couldntOpenWikimediaCommons: 'No se pudo abrir Wikimedia Commons.',
    photoByOpensWikimedia:
      'Foto de {{author}}, {{license}}. Abre Wikimedia Commons',
    photo: 'Foto: {{author}} · {{license}}',
  },
  postcard: {
    you: 'Tú',
    closeThePostcard: 'Cerrar la postal',
    postcardFromMessageSide: 'Postal de {{signed}}, lado del mensaje. {{note}}',
    postcardFromGreetingsFrom: 'Postal de {{signed}}: saludos desde {{name}}',
    turnsItToThe: 'La voltea al lado de la foto',
    turnsItOverTo: 'La voltea para leerla',
    youSentThis: 'Enviada por ti',
    from: 'De {{fromName}}',
    tapToSeeThe: 'Toca para ver el lado de la foto',
    tapTheCardTo: 'Toca la tarjeta para voltearla',
  },
  postcards: {
    postcards: 'Postales',
    yourPostcardFromIs: 'Tu postal desde {{name}} va en camino.',
    couldntSendThatJust: 'No se pudo enviar ahora. Inténtalo de nuevo.',
    sendOneFromYour: 'Envía una desde tu viaje',
    sending: 'Enviando…',
    sendAPostcardFrom: 'Enviar una postal desde aquí',
    stopsYourOwnTern:
      'Paradas a las que ya llegó tu charrán en esta migración. Solo se envía el lugar, una vez por parada.',
    received: 'Recibidas',
    noPostcardsYetWhen:
      'Aún no hay postales. Cuando el charrán de alguien de tu terna llegue a una parada, podrá enviarte una aquí.',
  },
  recipe: {
    recipe: 'Receta',
    thisRecipeIsntShared: 'Esta receta ya no está compartida.',
    you: 'Tú',
    savedToYourMeals: 'Guardada en tus comidas. Regístrala desde Comida.',
    keptItsUnderKept: 'Apartada. Está en «Para cocinar».',
    stopSharingThisMeal: '¿Dejar de compartir esta comida?',
    friendsWontSeeAny:
      'Tus amigos ya no verán “{{name}}”. Quien la haya apartado la conserva.',
    stopSharing: 'Dejar de compartir',
    couldntDoThatJust: 'No se pudo hacer ahora. Inténtalo de nuevo.',
    reportThisRecipe: '¿Reportar esta receta?',
    willBeSentTo:
      '“{{name}}” se enviará a Tern para revisarla. {{fromName}} no recibe ningún aviso.',
    report: 'Reportar',
    thanksItsBeenReported: 'Gracias. Ya se reportó.',
    couldntReportThatJust: 'No se pudo reportar ahora. Inténtalo de nuevo.',
    sharedByAt: 'Compartida por {{from}} en {{where}}',
    sharedBy: 'Compartida por {{from}}',
    whatsInItMakes: 'Qué lleva · rinde {{servings}}',
    whatsInIt: 'Qué lleva',
    inYourMeals: 'En tus comidas',
    saveToMyMeals: 'Guardar en mis comidas',
    keptToCookRemove: 'Para cocinar · quitar',
    keepThisRecipe: 'Apartar esta receta',
    removeFromKeptTo: 'Quitar de «Para cocinar»',
    reportThisRecipe2: 'Reportar esta receta',
  },
  recipeSwap: {
    you: 'Tú',
    recipeSwap: 'Intercambio de recetas',
    youShared: 'Compartiste {{name}}.',
    couldntShareThatJust: 'No se pudo compartir ahora. Inténtalo de nuevo.',
    opensAtYourShared: 'Se abre en la primera parada de tu ave compartida.',
    sharedHere: 'Compartidas aquí',
    yourSavedMeals: 'Tus comidas guardadas',
    allSharedHere: 'Todas compartidas aquí',
    noSavedMealsYet: 'Aún no hay comidas guardadas',
    saveOneInFood: 'Guarda una primero en Comida',
    shareAMeal: 'Compartir una comida',
    keptToCook: 'Para cocinar',
    earlierStops: 'Paradas anteriores',
    friendsRecipesAreHidden: 'Las recetas de tus amigos están ocultas.',
  },
  leaveRow: {
    deletesTheTernarySince: 'Borra la terna, porque eres su único miembro',
    leaveAndDelete: 'Salir y borrar {{name}}',
    leave: 'Salir de {{name}}',
    youreTheOnlyOne: 'Solo estás tú. Conservas tus puntos de ruta.',
    youKeepEveryWaypoint: 'Conservas todos los puntos de ruta que ganaste',
  },
  ternarySettings: {
    ternarySettings: 'Ajustes de la terna',
    couldntSaveThatJust: 'No se pudo guardar ahora. Inténtalo de nuevo.',
    aFriendAlreadyFlies: 'Alguien de tu terna ya vuela esa ave.',
    couldntChangeYourBird:
      'No se pudo cambiar tu ave ahora. Inténtalo de nuevo.',
    thanksItsBeenReported: 'Gracias. Ya se reportó.',
    couldntReportThatJust: 'No se pudo reportar ahora. Inténtalo de nuevo.',
    block: '¿Bloquear a {{name}}?',
    youllStopSeeingEach:
      'Dejarán de verse en {{name}}. {{name2}} no recibe ningún aviso. Para reportar también su nombre a Tern, elige Reportar.',
    block2: 'Bloquear',
    report: 'Reportar',
    couldntBlockJustNow: 'No se pudo bloquear ahora.',
    unblock: '¿Desbloquear a {{name}}?',
    youllSeeEachOther: 'Volverán a verse en {{name}}.',
    unblock2: 'Desbloquear',
    couldntUnblockJustNow: 'No se pudo desbloquear ahora.',
    delete: '¿Borrar {{name}}?',
    leave: '¿Salir de {{name}}?',
    youreTheOnlyOne:
      'Solo estás tú, así que al salir se borra para siempre. Conservas todos los puntos de ruta que ganaste.',
    youKeepEveryWaypoint:
      'Conservas todos los puntos de ruta que ganaste, y el ave compartida conserva los días que volaron en grupo. Los peces, postales y comidas que enviaste se van contigo, igual que los peces que te trajeron.',
    leaveAndDelete: 'Salir y borrar',
    leave2: 'Salir',
    couldntLeaveJustNow: 'No se pudo salir ahora. Inténtalo de nuevo.',
    yourBird: 'Tu ave',
    whatYouShare: 'Lo que compartes',
    shareThatImResting: 'Compartir que estoy descansando',
    otherwiseARestDay: 'Si no, un día de descanso solo muestra «Aquí»',
    flyPrivately: 'Volar en privado',
    friendsNeverSeeYou:
      'Tus amigos nunca te ven en el mapa ni en «Hoy en vuelo». Tus días siguen impulsando el ave compartida',
    nobodyEverSeesWhat:
      'Nadie ve nunca lo que comiste, pesaste o caminaste, tu racha ni cuánto ha volado tu propio charrán.',
    takingABreak: 'Tomar un descanso',
    hideTheTernaryFor: 'Ocultar la terna por ahora',
    journeyKeepsOneRow:
      'Viaje deja una fila para traerla de vuelta. Tus amigos no notan ningún cambio',
    hideFriendsFood: 'Ocultar comida de amigos',
    hidesTheRecipesFriends: 'Oculta las recetas que tus amigos comparten',
    forWhenSeeingWhat: 'Para cuando ver lo que comen tus amigos no te ayuda.',
    friends: 'Amigos',
    inviteAFriend: 'Invitar a alguien',
    code: 'Código {{inviteCode}}',
    blockOrReport: 'Bloquear o reportar',
    blockingIsSilentThey:
      'Bloquear es discreto: la otra persona simplemente deja de verte. Los reportes llegan a Tern y alguien del equipo los lee.',
    blocked: 'Personas bloqueadas',
  },
  startTernary: {
    giveYourTernaryA: 'Ponle un nombre a tu terna.',
    addYourName: 'Agrega tu nombre.',
    couldntReachTernJust:
      'No se pudo conectar con Tern ahora. Inténtalo de nuevo.',
    startATernary: 'Crear una terna',
    ternaryName: 'Nombre de la terna',
    migration: 'Migración',
    startTheTernary: 'Crear la terna',
    upToPeopleYou:
      'Hasta {{maxMembers}} personas, contándote. Recibirás un código para compartir.',
  },
  ternaryHome: {
    ternary: 'Terna',
    ternariesComeWithTern:
      'Las ternas vienen con Tern Plus y una cuenta, porque los amigos vuelan en grupo a través del servidor de Tern.',
    flyWithFriends: 'Vuela con amigos',
    flyingToday: 'Hoy en vuelo',
    you: 'Tú',
    resting: 'Descansando',
    here: 'Aquí',
    nobodyYetToday: 'Todavía nadie hoy',
    whoeverShowsUpWill: 'Quien esté presente volará aquí',
    together: 'En grupo',
    recipeSwap: 'Intercambio de recetas',
    shareAMealYou: 'Comparte una comida que te encante · {{promptFor}}',
    opensWhenYourShared:
      'Se abre cuando tu ave compartida llegue a su primera parada',
    postcards: 'Postales',
    fromTheStopsOn: 'De las paradas del viaje de cada quien',
    ternarySettings: 'Ajustes de la terna',
    whatYouShareInviting: 'Lo que compartes, invitaciones, salir',
    howDoesItWork: '¿Cómo funciona?',
    whatYouCanDo: 'Lo que pueden hacer en grupo y lo que ven tus amigos',
  },
  trailPicker: {
    trail: 'Estela {{name}}',
  },
  trail: {
    yourTernsTrail: 'La estela de tu charrán',
    aThankYouFor: 'Un agradecimiento por apoyar a Tern',
    backToArcticIf: 'Si Supporter termina, vuelve a Ártico.',
    supportersChooseTheColor:
      'Quienes apoyan a Tern eligen el color de la estela de su charrán.',
  },
  waypoints: {
    waypointsSoFar: 'Puntos de ruta hasta ahora',
    dayStreak_one: '☀ Racha de {{count}} día',
    dayStreak_other: '☀ Racha de {{count}} días',
    everyStepCounts: 'Cada paso cuenta',
    today: 'Hoy · ',
    stillOpenToday: 'Aún disponible hoy',
    nextStop: 'Próxima parada',
    toGo: 'Faltan {{waypoints}}',
    sinceYouLastLooked: 'Desde tu última visita:',
  },
  waypointsInfo: {
    yourWaypoints: 'Tus puntos de ruta',
    earnedOn_one: 'ganados en {{count}} día',
    earnedOn_other: 'ganados en {{count}} días',
    howItWorks: 'Cómo funciona',
    youEarnWaypointsFor:
      'Ganas puntos de ruta por estar presente: registrar, moverte, descansar y alcanzar tus metas.',
    aDayCountsOnce: 'Un día cuenta en cuanto ganas al menos un punto de ruta.',
    yourDayStreakCan_one:
      'Tu racha de {{count}} día puede ser más larga. Cuenta cada día en que tu teléfono registró que alcanzaste tu meta, incluso los de antes de Tern y los días en que no abriste la app.',
    yourDayStreakCan_other:
      'Tu racha de {{count}} días puede ser más larga. Cuenta cada día en que tu teléfono registró que alcanzaste tu meta, incluso los de antes de Tern y los días en que no abriste la app.',
    soFar: 'Hasta ahora',
    last7Days: 'Últimos 7 días',
    bestDay: 'Mejor día · {{shortDate}}',
  },
};
