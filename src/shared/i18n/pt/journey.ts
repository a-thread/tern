import type { journey as en } from '../en/journey';
import type { Messages } from '../messages';

export const journey: Messages<typeof en> = {
  journeyMap: {
    globe: 'Globo',
    next: 'Próxima: {{name}}',
    mapOfTheMigration: 'Mapa da migração. Rumo a {{name}}',
    mapOfTheMigration2: 'Mapa da migração',
    showsTheNameOf:
      'Mostra o nome da parada mais próxima. Use as ações Aproximar e Afastar para mudar o zoom.',
    zoomIn: 'Aproximar',
    zoomOut: 'Afastar',
    zoomToTheTern: 'Aproximar da andorinha-do-mar',
    showTheWholeRoute: 'Mostrar a rota inteira',
    flatMap: 'Mapa plano',
  },
  sendPostcard: {
    sendAPostcard: 'Enviar um cartão-postal',
    sending: 'Enviando…',
    postcardSent: 'Cartão-postal enviado',
    couldntSendItTry: 'Não deu para enviar. Tente de novo',
    postcardSentTo: 'Cartão-postal enviado para {{name}}',
    sendAPostcardFrom: 'Enviar um cartão-postal de {{name2}} para {{name}}',
  },
  ternaryCard: {
    makeAnAccount: 'Você tem o Plus. Crie uma conta para voar com amigos.',
    ternariesShareABird: 'Alguns amigos, uma ave compartilhada',
    withTernPlus: 'Vem com o Tern Plus',
    hide: 'Ocultar',
    you: 'você',
    flyWithFriends: 'Voe com amigos',
    startOrJoinA: 'Crie um bando ou entre em um',
    aFewFriendsOne: 'Alguns amigos, um pássaro só',
    yourTernary: 'Seu bando',
    yourTernaryIsHidden: 'Seu bando está oculto',
    showItOnJourney: 'Mostrar de novo em Jornada',
    yourTernary2: 'Seu bando',
    flyingToday: 'Voando hoje: {{names}}',
    yourSharedBird: 'Seu pássaro compartilhado',
    fishForYou_one: '{{count}} peixe para você',
    fishForYou_other: '{{count}} peixes para você',
  },
  trailLink: {
    chooseYourTrailColor: 'Escolha a cor do seu rastro',
  },
  destination: {
    couldntOpenWikimediaCommons: 'Não foi possível abrir o Wikimedia Commons.',
    photoOf: 'Foto de {{name}}',
    photoByOpensWikimedia:
      'Foto de {{author}}, {{license}}. Abre o Wikimedia Commons',
    photo: 'Foto: {{author}} · {{license}}',
    reached: 'Alcançada em {{shortDate}}',
    reached2: 'Alcançada',
    migration: 'Migração {{lap}}',
    aboutThisStop: 'Sobre esta parada',
  },
  journey: {
    migration: 'Migração {{lap}}',
    since: 'Desde {{monthName}}',
    yourRoute: 'Sua rota',
    journey: 'Jornada',
    waypointsEarnedOnDays_one:
      '{{waypoints}} pontos de rota, ganhos em {{count}} dia',
    waypointsEarnedOnDays_other:
      '{{waypoints}} pontos de rota, ganhos em {{count}} dias',
    explainsWaypointsAndHow: 'Explica os pontos de rota e como os dias contam',
    waypointsEarnedOnDays2_one: 'pontos de rota · ganhos em {{count}} dia',
    waypointsEarnedOnDays2_other: 'pontos de rota · ganhos em {{count}} dias',
    nextMilestone: 'Próximo marco',
    toGo: 'Faltam {{waypoints}}',
    whereTheRouteComes: 'De onde vem a rota',
    stops: 'Paradas',
    next: 'Próxima · {{waypoints}}',
    howWaypointsAreEarned: 'Como ganhar pontos de rota',
  },
  routeStrip: {
    theRouteSoFar: 'A rota até aqui',
  },
  milestone: {
    milestoneReachedMigration: 'Marco alcançado · Migração {{lap}}',
    milestoneReached: 'Marco alcançado',
    waypointsDaysOfShowing_one:
      '{{waypoints}} pontos de rota · {{count}} dia de presença',
    waypointsDaysOfShowing_other:
      '{{waypoints}} pontos de rota · {{count}} dias de presença',
    waypoints: '{{waypoints}} pontos de rota',
    nextStop: 'Próxima parada',
    toGo: '{{name}} · faltam {{waypoints}}',
  },
  flockLooks: {
    white: 'Branco',
    mint: 'Menta',
    gold: 'Dourado',
    salmon: 'Salmão',
    lavender: 'Lavanda',
    sky: 'Céu',
    lime: 'Lima',
    steel: 'Aço',
    terns: {
      white: 'Andorinha-do-mar branca',
      mint: 'Andorinha-do-mar menta',
      gold: 'Andorinha-do-mar dourada',
      salmon: 'Andorinha-do-mar salmão',
      lavender: 'Andorinha-do-mar lavanda',
      sky: 'Andorinha-do-mar céu',
      lime: 'Andorinha-do-mar lima',
      steel: 'Andorinha-do-mar aço',
    },
  },
  journeyTips: {
    seeTheWholeRoute: 'Veja a rota inteira.',
    tapHereOrDouble:
      'Toque aqui, ou toque duas vezes no mapa, para afastar. Faça de novo para voltar à sua andorinha-do-mar.',
    flatMapOrGlobe: 'Mapa plano ou globo.',
    switchHowTheAtlantic:
      'Escolha como o Atlântico aparece. O Tern lembra a sua escolha.',
    tapAStopTo: 'Toque em uma parada para ver onde ela fica.',
    itsNameShowsOn:
      'O nome aparece no mapa. Use dois dedos para aproximar e arraste para explorar.',
  },
  waypointSummary: {
    checkInLine: 'Registro de humor',
    weighIn: 'Pesagem',
    goalDay: 'Dia de meta',
    allMealsLogged: 'Todas as refeições registradas',
    waterGoal: 'Meta de água',
    movement: 'Movimento',
    medication: 'Medicação',
    restDay: 'Dia de descanso',
    streakBonus: 'Bônus de sequência',
    arrivedTogether: 'Chegada em bando',
    and: '{{names}} e {{last}}',
    log: 'Registrar {{name}}',
    checkIn: 'Registrar humor',
    dailyGoal: 'Meta diária',
    logMovement: 'Registrar movimento',
    greenland: 'Groenlândia',
  },
  routeInfo: {
    couldntOpenThePaper: 'Não foi possível abrir o artigo.',
    aRealTernsRoute: 'A rota de uma andorinha-do-mar de verdade',
    stops: '{{stops}} paradas · {{km}}',
    whereItComesFrom: 'De onde ela vem',
    in2007ScientistsFitted:
      'Em 2007, cientistas colocaram rastreadores minúsculos em andorinhas-do-mar-árticas que faziam ninho no nordeste da Groenlândia e as acompanharam por um ano inteiro. Sua andorinha-do-mar voa a rota que elas fizeram.',
    eachPartOfThe:
      'Cada parte da viagem tem a extensão média que as aves rastreadas voaram: {{km}} para o sul, {{km2}} ao longo do gelo da Antártida durante o verão austral e {{km3}} de volta para casa.',
    eachWaypointCarriesYour:
      'Cada ponto de rota leva sua andorinha-do-mar {{kmPerWaypoint}} km adiante. Assim, marcando presença num dia típico, a volta completa leva cerca de um ano, como a da ave.',
    theStopsAreReal:
      'As paradas são lugares reais, nas rotas rastreadas ou perto delas. As andorinhas-do-mar passam pela maioria sem pousar.',
    sources: 'Fontes',
    opensThePaper: '{{cite}}: {{title}}. Abre o artigo',
  },
  aboutTernary: {
    /** `{{link}}` is `turnThatOn`. */
    resting: 'Que você está descansando, se você {{link}}',
    /** `{{link}}` is `flyPrivatelyInTernary`. */
    offTheMap:
      'Quer ficar fora do mapa? Ative {{link}}. Dá para fazer uma pausa ou sair quando quiser, sem perder nenhum ponto de rota. Todo mundo no bando tem Tern Plus, e cada pessoa participa de um bando por vez.',
    howDoesItWork: 'Como funciona?',
    whatYouCanDo: 'O que dá para fazer em grupo',
    flyOneBirdTogether: 'Voem com um pássaro só',
    eachDayYouShow:
      'Cada dia em que você marca presença, descansando ou não, o pássaro compartilhado voa mais longe.',
    whenYourSharedBird:
      'Quando o pássaro compartilhado chega a uma nova parada, todo mundo ganha {{arrivalPoints}} pontos de rota!',
    sendFish: 'Enviem peixes',
    sendEachOtherUp:
      'Cada pessoa pode enviar até {{maxFishPerDay}} peixes por dia, para incentivar o bando a seguir rumo às metas.',
    sendPostcards: 'Enviem cartões-postais',
    whenYourOwnBird:
      'Quando o seu pássaro chegar a uma nova parada, mande um cartão-postal de lá.',
    swapMeals: 'Troquem refeições',
    shareYourSavedMeals:
      'Compartilhe suas refeições salvas com as pessoas do seu bando. As receitas vão com as quantidades.',
    saveAFriendsMeal:
      'Salve a refeição de outra pessoa do bando entre as suas, pronta para registrar sem calcular quantidades.',
    whatFriendsCanSee: 'O que os amigos podem ver',
    thatYouShowedUp: 'Que você marcou presença hoje',
    turnThatOn: 'ativar essa opção',
    theFishPostcardsAnd:
      'Os peixes, cartões-postais e refeições que você envia',
    whatFriendsNeverSee: 'O que os amigos nunca veem',
    whatYouEatOr: 'O que você come ou quanto pesa',
    howMuchYouWalk: 'Quanto você caminha ou se exercita',
    yourStreakOrHow:
      'Sua sequência, ou até onde o seu próprio pássaro voou (fora os cartões-postais que você escolher enviar)',
    caloriesOrNutritionIn:
      'Calorias ou nutrientes das refeições que você compartilha, ou quanto você comeu',
    flyPrivatelyInTernary: 'Voar em modo privado nos Ajustes do bando',
  },
  settingsLink: {
    opensTernarySettings: 'Abre os Ajustes do bando',
  },
  bringFish: {
    bringSomeoneAFish: 'Leve um peixe para alguém',
    onceFriendsJoinYou:
      'Quando seus amigos entrarem, dá para levar um peixe para eles aqui.',
    aFishWaitsIn:
      'O peixe espera no bico da andorinha-do-mar da pessoa até ela abrir o Tern de novo. Hoje você ainda pode levar mais {{left}}.',
    thatsAllTheFish: 'Os peixes de hoje acabaram. Amanhã você pode levar mais.',
  },
  fishGift: {
    ternsBringEachOther:
      'As andorinhas-do-mar levam peixes umas às outras para mostrar carinho.',
  },
  friendTile: {
    bringAFish: 'Levar um peixe para {{name}}',
    brought: 'levado',
    youBroughtThemA: 'Você já levou um peixe hoje',
    youBroughtThemFish: 'Você já levou {{n}} peixes hoje',
  },
  useBringFish: {
    youBroughtAFish: 'Você levou um peixe para {{name}}.',
    couldntBringThatFish: 'Não deu para levar esse peixe agora. Tente de novo.',
  },
  fishBySender: {
    broughtYouAFish: '{{fromName}} trouxe um peixe para você',
    broughtYouFish: '{{fromName}} trouxe {{fish}} peixes para você',
  },
  flockMap: {
    you: 'Você',
    yourSharedBirdLast:
      'Seu pássaro compartilhado, que parou por último em {{name}}. Quem marcar presença hoje voa ao lado dele.',
    yourSharedBirdOn:
      'Seu pássaro compartilhado, a caminho da primeira parada. Quem marcar presença hoje voa ao lado dele.',
    onlyYouSeeYour: ' Só você vê o seu próprio pássaro.',
  },
  hiddenRow: {
    hidden: 'Invisível',
    stopFlyingPrivately: 'Parar de voar em modo privado?',
    friendsWillSeeYou:
      'Seus amigos vão ver você no mapa e em Voando hoje nos dias em que você marcar presença.',
    unhideMe: 'Aparecer de novo',
    couldntSaveThatJust: 'Não deu para salvar agora. Tente de novo.',
    you: 'Você',
    friendsDontSeeYou: 'Seus amigos não veem você. Toque para aparecer',
  },
  inviteCard: {
    inviteYourFriends: 'Convide seus amigos',
    itsJustYouIn:
      'Por enquanto só tem você em {{name}}. Envie o código para seus amigos e eles podem entrar pela Jornada.',
    inviteCode: 'Código de convite {{split}}',
    shareInvite: 'Compartilhar convite',
  },
  lookCell: {
    aFriendFliesIt: '{{name}}, já escolhido por alguém do bando',
  },
  ternaryIntro: {
    whatsATernary: 'O que é um bando?',
    accountabilityBuddiesWithoutSharing:
      'Parceria para manter o compromisso, sem expor os detalhes. Seus amigos veem que você marcou presença, nunca o que você comeu, pesou ou caminhou.',
    carryOneSharedBird: 'Levem um pássaro compartilhado cada vez mais longe',
    cheerEachOtherOn: 'Troquem incentivos com peixes e cartões-postais',
    swapRecipesReadyTo: 'Troquem receitas, prontas para registrar',
    howDoesItWork: 'Como funciona?',
    whatYouCanDo: 'O que dá para fazer em grupo e o que os amigos veem',
    startATernary: 'Criar um bando',
    joinWithACode: 'Entrar com um código',
    everyoneInATernary:
      'Todo mundo em um bando tem Tern Plus, e qualquer pessoa pode sair quando quiser.',
  },
  youFields: {
    yourName: 'Seu nome',
    yourBird: 'Seu pássaro · ',
    howYouFlyOn:
      'Como você aparece voando no mapa. Os pássaros em cinza já são de alguém do bando; dá para trocar o seu depois.',
    howYouFlyOn2:
      'Como você aparece voando no mapa. Se alguém do bando já voa com ele, você fica com o próximo livre; dá para trocar depois.',
  },
  useInvite: {
    flyWithMeIn:
      'Voe comigo no Tern: entre no meu bando “{{name}}” aqui: {{joinLinkFor}} (ou digite o código {{inviteCode}}).',
  },
  needsPlus: {
    notSyncing:
      'Você tem o Tern Plus, mas este registro fica neste celular, então ainda não pode entrar em um bando.',
    makeAccount: 'Criar sua conta',
    ternariesComeWithTern: 'Os bandos vêm com o Tern Plus',
    friendsFlyTogetherThrough:
      'Os amigos voam juntos pelo servidor do Tern, então todo mundo em um bando tem uma conta com Tern Plus. Seu convite fica guardado, e você volta direto para cá para entrar assim que tiver a sua.',
    friendsFlyTogetherThrough2:
      'Os amigos voam juntos pelo servidor do Tern, então todo mundo em um bando tem uma conta com Tern Plus.',
    inviteCode: 'Código de convite {{split}}',
    renewTernPlus: 'Renovar o Tern Plus',
    getTernPlus: 'Assinar o Tern Plus',
  },
  joinTernary: {
    noTernaryHasThat: 'Nenhum bando tem esse código. Confira com quem enviou.',
    thatTernaryIsFull: 'Esse bando está cheio.',
    youreAlreadyInA: 'Você já está em um bando.',
    inviteCodesAreLetters:
      'Os códigos de convite têm {{inviteLength}} letras e números.',
    addYourName: 'Coloque seu nome.',
    couldntReachTernJust: 'Não deu para conectar ao Tern agora. Tente de novo.',
    joinATernary: 'Entrar em um bando',
    inviteCode: 'Código de convite',
    askWhoeverStartedThe: 'Peça o código para quem criou o bando.',
    join: 'Entrar',
  },
  postcardCard: {
    youSentThis: 'Você enviou este',
    from: 'De {{fromName}}',
    greetingsFrom: 'Lembranças de',
    postcardYouSentGreetings:
      'Cartão-postal que você enviou: lembranças de {{name}}',
    postcardFromGreetingsFrom:
      'Cartão-postal de {{fromName}}: lembranças de {{name}}',
    opensThePostcard: 'Abre o cartão-postal',
    tapToOpen: 'Toque para abrir',
  },
  postmarkStamp: {
    postmark: 'Carimbo: {{place}}',
  },
  stamp: {
    stampTheSendersTern: 'Selo: a andorinha-do-mar de quem enviou',
  },
  postcardBack: {
    postCard: 'Cartão-postal',
    to: 'Para: {{to}}',
  },
  postcardFront: {
    greetingsFrom: 'Lembranças de',
    couldntOpenWikimediaCommons: 'Não foi possível abrir o Wikimedia Commons.',
    photoByOpensWikimedia:
      'Foto de {{author}}, {{license}}. Abre o Wikimedia Commons',
    photo: 'Foto: {{author}} · {{license}}',
  },
  postcard: {
    you: 'Você',
    closeThePostcard: 'Fechar o cartão-postal',
    postcardFromMessageSide:
      'Cartão-postal de {{signed}}, lado da mensagem. {{note}}',
    postcardFromGreetingsFrom:
      'Cartão-postal de {{signed}}: lembranças de {{name}}',
    turnsItToThe: 'Vira para o lado da foto',
    turnsItOverTo: 'Vira o cartão para ler',
    youSentThis: 'Você enviou este',
    from: 'De {{fromName}}',
    tapToSeeThe: 'Toque para ver o lado da foto',
    tapTheCardTo: 'Toque no cartão para virar',
  },
  postcards: {
    postcards: 'Cartões-postais',
    yourPostcardFromIs: 'Seu cartão-postal de {{name}} está a caminho.',
    couldntSendThatJust: 'Não deu para enviar agora. Tente de novo.',
    sendOneFromYour: 'Envie um da sua jornada',
    sending: 'Enviando…',
    sendAPostcardFrom: 'Enviar um cartão-postal daqui',
    stopsYourOwnTern:
      'Paradas que a sua andorinha-do-mar já alcançou nesta migração. Só o lugar é enviado, uma vez por parada.',
    received: 'Recebidos',
    noPostcardsYetWhen:
      'Nenhum cartão-postal ainda. Quando a andorinha-do-mar de alguém do bando chegar a uma parada, essa pessoa pode mandar um para cá.',
  },
  recipe: {
    recipe: 'Receita',
    thisRecipeIsntShared: 'Esta receita não está mais compartilhada.',
    you: 'Você',
    savedToYourMeals: 'Salva nas suas refeições. Registre em Comida.',
    keptItsUnderKept: 'Guardada. Está em Para cozinhar.',
    stopSharingThisMeal: 'Parar de compartilhar esta refeição?',
    friendsWontSeeAny:
      'Seus amigos não vão mais ver “{{name}}”. Quem guardou continua com ela.',
    stopSharing: 'Parar de compartilhar',
    couldntDoThatJust: 'Não deu para fazer isso agora. Tente de novo.',
    reportThisRecipe: 'Denunciar esta receita?',
    willBeSentTo:
      '“{{name}}” vai ser enviada ao Tern para análise. {{fromName}} não fica sabendo.',
    report: 'Denunciar',
    thanksItsBeenReported: 'Obrigado. A denúncia foi enviada.',
    couldntReportThatJust: 'Não deu para denunciar agora. Tente de novo.',
    sharedByAt: 'Compartilhada por {{from}} em {{where}}',
    sharedBy: 'Compartilhada por {{from}}',
    whatsInItMakes: 'O que vai nela · rende {{servings}}',
    whatsInIt: 'O que vai nela',
    inYourMeals: 'Nas suas refeições',
    saveToMyMeals: 'Salvar nas minhas refeições',
    keptToCookRemove: 'Para cozinhar · remover',
    keepThisRecipe: 'Guardar esta receita',
    removeFromKeptTo: 'Remover de Para cozinhar',
    reportThisRecipe2: 'Denunciar esta receita',
  },
  recipeSwap: {
    you: 'Você',
    recipeSwap: 'Troca de receitas',
    youShared: 'Você compartilhou {{name}}.',
    couldntShareThatJust: 'Não deu para compartilhar agora. Tente de novo.',
    opensAtYourShared: 'Abre na primeira parada do seu pássaro compartilhado.',
    sharedHere: 'Compartilhadas aqui',
    yourSavedMeals: 'Suas refeições salvas',
    allSharedHere: 'Todas compartilhadas aqui',
    noSavedMealsYet: 'Nenhuma refeição salva ainda',
    saveOneInFood: 'Salve uma em Comida primeiro',
    shareAMeal: 'Compartilhar uma refeição',
    keptToCook: 'Para cozinhar',
    earlierStops: 'Paradas anteriores',
    friendsRecipesAreHidden: 'As receitas dos amigos estão ocultas.',
  },
  leaveRow: {
    deletesTheTernarySince: 'Apaga o bando, já que você é a única pessoa nele',
    leaveAndDelete: 'Sair e apagar {{name}}',
    leave: 'Sair de {{name}}',
    youreTheOnlyOne: 'Só tem você nele. Você mantém seus pontos de rota.',
    youKeepEveryWaypoint: 'Você mantém todos os pontos de rota que ganhou',
  },
  ternarySettings: {
    ternarySettings: 'Ajustes do bando',
    couldntSaveThatJust: 'Não deu para salvar agora. Tente de novo.',
    aFriendAlreadyFlies: 'Alguém do bando já voa com esse pássaro.',
    couldntChangeYourBird:
      'Não deu para trocar seu pássaro agora. Tente de novo.',
    thanksItsBeenReported: 'Obrigado. A denúncia foi enviada.',
    couldntReportThatJust: 'Não deu para denunciar agora. Tente de novo.',
    block: 'Bloquear {{name}}?',
    youllStopSeeingEach:
      'Vocês deixam de se ver em {{name}}. {{name2}} não fica sabendo. Para também denunciar o nome ao Tern, escolha Denunciar.',
    block2: 'Bloquear',
    report: 'Denunciar',
    couldntBlockJustNow: 'Não deu para bloquear agora.',
    unblock: 'Desbloquear {{name}}?',
    youllSeeEachOther: 'Vocês voltam a se ver em {{name}}.',
    unblock2: 'Desbloquear',
    couldntUnblockJustNow: 'Não deu para desbloquear agora.',
    delete: 'Apagar {{name}}?',
    leave: 'Sair de {{name}}?',
    youreTheOnlyOne:
      'Só tem você nele, então sair apaga o bando de vez. Você mantém todos os pontos de rota que ganhou.',
    youKeepEveryWaypoint:
      'Você mantém todos os pontos de rota que ganhou, e o pássaro compartilhado guarda os dias em que vocês voaram em bando. Os peixes, cartões-postais e refeições que você enviou saem com você, assim como os peixes que trouxeram para você.',
    leaveAndDelete: 'Sair e apagar',
    leave2: 'Sair',
    couldntLeaveJustNow: 'Não deu para sair agora. Tente de novo.',
    yourBird: 'Seu pássaro',
    whatYouShare: 'O que você compartilha',
    shareThatImResting: 'Mostrar que estou descansando',
    otherwiseARestDay: 'Se não, um dia de descanso aparece só como “Aqui”',
    flyPrivately: 'Voar em modo privado',
    friendsNeverSeeYou:
      'Seus amigos nunca veem você no mapa nem em Voando hoje. Seus dias continuam levando o pássaro compartilhado',
    nobodyEverSeesWhat:
      'Ninguém nunca vê o que você comeu, pesou ou caminhou, sua sequência ou até onde a sua própria andorinha-do-mar voou.',
    takingABreak: 'Dando um tempo',
    hideTheTernaryFor: 'Ocultar o bando por enquanto',
    journeyKeepsOneRow:
      'A Jornada mantém uma linha para trazê-lo de volta. Para seus amigos, nada muda',
    hideFriendsFood: 'Esconder comida do bando',
    hidesTheRecipesFriends: 'Esconde as receitas que o pessoal compartilha',
    forWhenSeeingWhat:
      'Para quando ver o que os outros comem não estiver ajudando.',
    friends: 'Amigos',
    inviteAFriend: 'Convidar um amigo',
    code: 'Código {{inviteCode}}',
    blockOrReport: 'Bloquear ou denunciar',
    blockingIsSilentThey:
      'O bloqueio é silencioso: a pessoa só deixa de ver você. Uma denúncia vai para o Tern e é lida por uma pessoa.',
    blocked: 'Pessoas bloqueadas',
  },
  startTernary: {
    giveYourTernaryA: 'Dê um nome ao seu bando.',
    addYourName: 'Coloque seu nome.',
    couldntReachTernJust: 'Não deu para conectar ao Tern agora. Tente de novo.',
    startATernary: 'Criar um bando',
    ternaryName: 'Nome do bando',
    migration: 'Migração',
    startTheTernary: 'Criar o bando',
    upToPeopleYou:
      'Até {{maxMembers}} pessoas, contando você. Você recebe um código para compartilhar.',
  },
  ternaryHome: {
    ternary: 'Bando',
    ternariesComeWithTern:
      'Os bandos vêm com o Tern Plus e uma conta, já que os amigos voam juntos pelo servidor do Tern.',
    flyWithFriends: 'Voe com amigos',
    flyingToday: 'Voando hoje',
    you: 'Você',
    resting: 'Descansando',
    here: 'Aqui',
    nobodyYetToday: 'Ninguém ainda hoje',
    whoeverShowsUpWill: 'Quem marcar presença vai voar aqui',
    together: 'Em grupo',
    recipeSwap: 'Troca de receitas',
    shareAMealYou: 'Compartilhe uma refeição que você adora · {{promptFor}}',
    opensWhenYourShared:
      'Abre quando o pássaro compartilhado chegar à primeira parada',
    postcards: 'Cartões-postais',
    fromTheStopsOn: 'Das paradas da jornada de cada um',
    ternarySettings: 'Ajustes do bando',
    whatYouShareInviting: 'O que você compartilha, convites, sair',
    howDoesItWork: 'Como funciona?',
    whatYouCanDo: 'O que dá para fazer em grupo e o que os amigos veem',
  },
  trailPicker: {
    trail: 'Rastro {{name}}',
  },
  trail: {
    yourTernsTrail: 'O rastro da sua andorinha-do-mar',
    aThankYouFor: 'Um agradecimento por apoiar o Tern',
    backToArcticIf: 'Volta para a cor Ártico se o Supporter acabar.',
    supportersChooseTheColor:
      'Quem apoia escolhe a cor do rastro da própria andorinha-do-mar.',
  },
  waypoints: {
    waypointsSoFar: 'Pontos de rota até aqui',
    dayStreak_one: '☀ Sequência de {{count}} dia',
    dayStreak_other: '☀ Sequência de {{count}} dias',
    everyStepCounts: 'Cada passo conta',
    today: 'Hoje · ',
    stillOpenToday: 'Ainda dá tempo hoje',
    nextStop: 'Próxima parada',
    toGo: 'Faltam {{waypoints}}',
    sinceYouLastLooked: 'Desde a sua última visita:',
  },
  waypointsInfo: {
    yourWaypoints: 'Seus pontos de rota',
    earnedOn_one: 'ganhos em {{count}} dia',
    earnedOn_other: 'ganhos em {{count}} dias',
    howItWorks: 'Como funciona',
    youEarnWaypointsFor:
      'Você ganha pontos de rota por marcar presença: registrar, se movimentar, descansar e alcançar suas metas.',
    aDayCountsOnce:
      'Um dia conta quando você ganha pelo menos um ponto de rota nele.',
    yourDayStreakCan_one:
      'Sua sequência de {{count}} dia pode ser maior que isso. Ela conta cada dia em que o celular registrou que você alcançou sua meta, incluindo dias antes do Tern e dias em que você não abriu o app.',
    yourDayStreakCan_other:
      'Sua sequência de {{count}} dias pode ser maior que isso. Ela conta cada dia em que o celular registrou que você alcançou sua meta, incluindo dias antes do Tern e dias em que você não abriu o app.',
    soFar: 'Até aqui',
    last7Days: 'Últimos 7 dias',
    bestDay: 'Melhor dia · {{shortDate}}',
  },
};
