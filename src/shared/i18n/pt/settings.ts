import type { settings as en } from '../en/settings';
import type { Messages } from '../messages';

export const settings: Messages<typeof en> = {
  about: {
    aboutTern: 'Sobre o Tern',
    aKinderTrackerBuilt: 'Um jeito mais gentil de acompanhar, feito para durar',
    ternIsNamedFor:
      'O nome Tern™ vem da andorinha-do-mar-ártica (arctic tern, em inglês), a ave com a migração mais longa da Terra. A cada dia em que você marca presença, a sua voa um pouco mais longe.',
    whatTernPromises: 'O que o Tern promete',
    rewardedForWhatYou:
      '• Recompensa pelo que você faz, nunca pelo que diz a balança ou a contagem de calorias.',
    restDaysCountAs: '• Dias de descanso contam como marcar presença.',
    hideTheNumbersOr:
      '• Esconda os números ou desligue peso, sequências e metas, tudo de graça.',
    noAdsNoAccount:
      '• Sem anúncios, sem precisar de conta, e seus dados nunca são vendidos.',
    aTrackingToolNot:
      '• Uma ferramenta de acompanhamento, não aconselhamento médico.',
    aLetterFromAiden: 'Uma carta do Aiden',
    supportTern: 'Apoie o Tern',
    bringTernAFish: 'Leve um peixe para o Tern',
    ifTernHasHelped:
      'Se o Tern ajudou você, dá para deixar uma gorjeta. Ela não desbloqueia nada.',
  },
  letterRest: {
    couldntOpen: 'Não foi possível abrir {{what}}.',
    withFeedbackFromMy:
      'Com o retorno da minha cara-metade, acrescentei proteções contra outras armadilhas em torno de registros, comida e movimento, mais jeitos de fazer anotações, e os bandos, para a gente poder mandar receitas e peixinhos um para o outro.',
    myHopeIsThat:
      'Minha esperança é que o Tern continue gratuito, com o Tern Plus cobrindo a conta e a sincronização, para que pessoas como nós possam seguir voando rumo às nossas metas, e além delas.',
    ifYoureAFellow:
      'Se você também programa (ou só tem curiosidade), fique à vontade para dar uma olhada no código-fonte no GitHub. E se o Tern fizer sentido para você, vou adorar ter notícias suas!',
    iHopeYouGet:
      'Espero que você encontre alegria num projeto que já me trouxe bastante.',
    sourceCodeOnGithub: 'Código-fonte no GitHub',
    emailAiden: 'Escrever para o Aiden',
    yourMailApp: 'seu app de e-mail',
  },
  letter: {
    iMadeTernFor:
      'Eu fiz o Tern para mim. Eu usava um app que se apresentava como uma ferramenta para me ajudar a emagrecer e ter saúde, mas no fim acabei voltando a velhos hábitos de alimentação desordenada. Então, nas horas vagas, comecei a construir algo diferente: um app que fizesse bem, que desse vontade de voltar, e que não tentasse me vender nada nem vender nada meu.',
    readTheWholeLetter: 'Ler a carta inteira',
  },
  supporterRow: {
    becomeASupporter: 'Seja Supporter',
    ternPlusEveryYear:
      'Tern Plus todo ano, com uma cor de rastro para a sua andorinha-do-mar',
  },
  tipTile: {
    aFish: '{{fish}}',
    tipA: 'Gorjeta de {{price}}: {{fish}}',
  },
  tipFish: {
    capelin: 'capelim',
    herring: 'arenque',
    sandEel: 'galeota',
  },
  tipThanks: {
    thankYouForThe:
      'Obrigado pelo peixe ({{fish}}). Ele ajuda o Tern a seguir voando.',
    thankYouYourTip:
      'Obrigado. Sua gorjeta será concluída assim que o pagamento for confirmado.',
  },
  tipJar: {
    couldntReachTheStore: 'Não foi possível acessar a loja. Tente de novo.',
  },
  aboutSummary: {
    whyTernExistsAnd: 'Por que o Tern existe e um pote de gorjetas',
    whyTernExists: 'Por que o Tern existe',
  },
  activitySettings: {
    stepsAndActivity: 'Passos e atividade',
    steps: 'Passos',
    movement: 'Movimento',
    reminder: 'Lembrete',
  },
  movementSettingsRows: {
    allowTernToRead:
      'Permita que o Tern leia os treinos no app {{healthAppName}} para contá-los.',
    trackMovement: 'Registrar movimento',
    swimsRidesLiftingClasses:
      'Natação, pedal, musculação, aulas: sem calorias, só minutos',
    countsAsAGoal: 'Conta como dia de meta',
    minutesOfMovementMakes:
      '{{movementGoalMinutes}} minutos de movimento já valem um dia de meta, mesmo que os passos fiquem abaixo. Caminhadas e corridas já contam como passos.',
    fewerMinutes: 'Menos minutos',
    moreMinutes: 'Mais minutos',
  },
  restDaysRow: {
    restDays: 'Dias de descanso',
    perWeekStreakProtected:
      '{{restDaysPerWeek}} por semana, sequência protegida',
    none: 'Nenhum',
  },
  stepGoalRow: {
    dailyStepGoal: 'Meta diária de passos',
  },
  accountSection: {
    tern: 'Tern {{version}}',
    signOut: 'Sair',
  },
  eatReminderRows: {
    remindersToEat: 'Lembretes para comer',
    aGentleNudgeTo: 'Um toque gentil para comer, sem nada para registrar',
    midday: 'Meio-dia',
    evening: 'Noite',
  },
  logHomeMark: {
    syncedToYourAccount: 'Sincronizado com sua conta',
    keptOnThisPhone: 'Guardado neste celular',
  },
  mealReminderRows: {
    mealReminders: 'Lembretes de refeição',
    midday: 'Meio-dia',
    evening: 'Noite',
  },
  moodReminderRows: {
    checkInReminder: 'Lembrete do registro de humor',
    time: 'Horário',
  },
  profileSection: {
    savedOnPhoneOnly: 'Salvo só no celular. Entre ou crie uma conta',
    savedOnPhoneOnly2: 'Salvo só no celular',
    signInOrCreate: 'Entre ou crie uma conta',
    firstName: 'Nome',
    sampleDataNothingIs: 'Dados de exemplo · nada é salvo',
    accountAndData: 'Conta e dados',
  },
  timeOfDayRow: {
    anHourEarlier: '{{label}}: uma hora antes',
    anHourLater: '{{label}}: uma hora depois',
    hour: '{{label}}: hora',
    minutesEarlier: '{{label}}: {{minuteStep}} minutos antes',
    minutesLater: '{{label}}: {{minuteStep}} minutos depois',
    minutes: '{{label}}: minutos',
  },
  settingsPage: {
    settings: 'Ajustes',
  },
  streakReminderRows: {
    streakReminders: 'Lembretes de sequência',
    needsStepsFromWhich:
      'Precisa dos passos do app {{healthAppName}}, que estão desligados em Dados de saúde',
  },
  timeStepperRow: {
    earlier: '{{label}} mais cedo',
    later: '{{label}} mais tarde',
  },
  unitsRow: {
    units: 'Unidades',
  },
  waterReminderRows: {
    waterReminder: 'Lembrete de água',
    from: 'Das',
    until: 'Até',
    every: 'A cada',
    hours_one: '1 hora',
    hours_other: '{{everyHours}} horas',
  },
  weightReminderRows: {
    weighInReminder: 'Lembrete de pesagem',
    day: 'Dia',
    time: 'Horário',
  },
  appointmentSummary: {
    meals: 'REFEIÇÕES',
    mealDays: 'Dias com refeições registradas: {{logged}} de {{days}}',
    calories: '  Cerca de {{calories}} calorias',
    weight: 'PESO',
    mood: 'HUMOR E ESTRESSE',
    movement: 'MOVIMENTO E DESCANSO',
    movementDays: '  Dias com movimento registrado: {{logged}} de {{days}}',
    restDays: '  Dias de descanso tirados: {{rest}}',
    ternSummary: 'Resumo do Tern',
    couldntMakeTheSummary: 'Não foi possível montar o resumo — tente de novo.',
    shareASummary: 'Compartilhar um resumo',
    aPlainSummaryOf:
      'Um resumo simples das suas refeições e de como você se sentiu com elas, com peso, humor e movimento se você registra esses dados. Ele segue suas preferências de exibição e deixa de fora as notas que você escreveu. Você escolhe para quem enviar.',
    last4Weeks: 'Últimas 4 semanas',
    last2Weeks: 'Últimas 2 semanas',
    forADietitianTherapist: 'Para nutricionista, terapeuta ou médico',
    madeOnThisPhone:
      'Feito neste celular e enviado só para onde você escolher. Nada vai para a nuvem.',
    ternSummaryToDays:
      'Resumo do Tern: {{shortDate}} a {{shortDate2}} ({{span}} dias)',
    madeOnMyPhone:
      'Feito no meu celular e compartilhado por mim. O Tern é uma ferramenta de acompanhamento, não aconselhamento médico.',
    feeling: ' ({{mealScoreWord}}, se sentindo {{mealScoreWord2}})',
    nothingToday: 'nada hoje',
    noWeighIns: '  Nenhuma pesagem',
    moodStress:
      '  {{shortDate}}: humor {{mood}}/{{max}} ({{scoreWord}}), estresse {{stress}}/{{max}} ({{scoreWord2}})',
    noCheckIns: '  Nenhum registro de humor',
    digestion: 'DIGESTÃO',
    digestionDay_one:
      '  {{shortDate}}: {{count}} registro, média {{average}}/5 ({{word}})',
    digestionDay_other:
      '  {{shortDate}}: {{count}} registros, média {{average}}/5 ({{word}})',
    noDigestion: '  Nenhum registro',
  },
  consentSection: {
    healthDataConsentNot:
      'Consentimento para dados de saúde: não dado. Ativar sincronização',
    turnOnSync: 'Ativar sincronização',
    yourLogIsOnly:
      'Seu registro está só neste celular. Concorde para guardá-lo na sua conta e sincronizar com todos os celulares em que você entrar.',
    withdrawConsent: 'Retirar o consentimento?',
    ternStopsSyncingAnd:
      'O Tern para de sincronizar e mantém seu registro neste celular. A cópia da sua conta no servidor é apagada. Sua conta e o Tern Plus continuam, e você pode concordar de novo depois.',
    withdraw: 'Retirar',
    couldntWithdrawConsentPlease:
      'Não foi possível retirar o consentimento — tente de novo.',
    healthDataConsentGiven:
      'Consentimento para dados de saúde: dado em {{since}}. Retirar',
    withdrawConsent2: 'Retirar consentimento',
    youAgreedOnTo:
      'Em {{since}}, você concordou em guardar seus dados de saúde na sua conta',
  },
  dataSection: {
    saved: 'Salvo: {{savedAs}}.',
    couldntExportYourData:
      'Não foi possível exportar seus dados — tente de novo.',
    couldntOpenThatFile: 'Não foi possível abrir esse arquivo — tente de novo.',
    restoreFromThisFile: 'Restaurar a partir deste arquivo?',
    everythingInTheExport:
      'Tudo o que está na exportação é adicionado a este celular. O que já está aqui continua, e seus ajustes são substituídos pelos do arquivo. Para recomeçar só com o arquivo, apague seus dados antes.',
    everythingInTheExport2:
      'Tudo o que está na exportação é adicionado à sua conta. O que já está lá continua, assim como seus ajustes. Para recomeçar só com o arquivo, apague seus dados antes.',
    restore: 'Restaurar',
    restoredEntries_one: '{{count}} registro restaurado.',
    restoredEntries_other: '{{count}} registros restaurados.',
    everythingInThatFile: 'Tudo o que há nesse arquivo já estava aqui.',
    couldntRestoreThatFile:
      'Não foi possível restaurar esse arquivo — nada foi alterado.',
    deleteAllYourData: 'Apagar todos os seus dados?',
    thisErasesYourFood:
      'Isso apaga do Tern seu registro de comida, refeições salvas, pesagens, água, movimento, histórico de medicação e humor, histórico de sono e digestão, registros depois das refeições, notas do dia, pontos de rota, dias de descanso e ajustes. Não dá para desfazer. Você vai sair da conta, e seu login continua para você recomeçar do zero.',
    thisErasesYourFood2:
      'Isso apaga do Tern seu registro de comida, refeições salvas, pesagens, água, movimento, histórico de medicação e humor, histórico de sono e digestão, registros depois das refeições, notas do dia, pontos de rota, dias de descanso e ajustes. Não dá para desfazer. O Tern recomeça do zero.',
    thisErasesYourFood3:
      'Isso apaga deste celular seu registro de comida, refeições salvas, pesagens, água, movimento, histórico de medicação e humor, histórico de sono e digestão, registros depois das refeições, notas do dia, pontos de rota, dias de descanso e ajustes. Não dá para desfazer. Você vai sair da conta, e seu login continua para você recomeçar do zero.',
    thisErasesYourFood4:
      'Isso apaga deste celular seu registro de comida, refeições salvas, pesagens, água, movimento, histórico de medicação e humor, histórico de sono e digestão, registros depois das refeições, notas do dia, pontos de rota, dias de descanso e ajustes. Não dá para desfazer. O Tern recomeça do zero.',
    delete: 'Apagar',
    couldntDeleteYourData:
      'Não foi possível apagar seus dados — tente de novo.',
    couldntOpenCancelTern:
      'Não foi possível abrir {{storeName}} — cancele o Tern Plus na página de assinaturas.',
    deleteYourAccount: 'Excluir sua conta?',
    thisPermanentlyDeletesYour:
      'Isso exclui para sempre sua conta e todos os seus dados: registro de comida, refeições salvas, pesagens, água, movimento, histórico de medicação e humor, histórico de sono e digestão, registros depois das refeições, notas do dia, pontos de rota, dias de descanso e ajustes. Não dá para desfazer.\n\nIsso não cancela o Tern Plus. Cancele antes a assinatura na loja ({{store}}), ou a cobrança vai continuar.',
    thisPermanentlyDeletesYour2:
      'Isso exclui para sempre sua conta e todos os seus dados: registro de comida, refeições salvas, pesagens, água, movimento, histórico de medicação e humor, histórico de sono e digestão, registros depois das refeições, notas do dia, pontos de rota, dias de descanso e ajustes. Não dá para desfazer.',
    deleteAccount: 'Excluir conta',
    open: 'Abrir {{store}}',
    couldntDeleteYourAccount:
      'Não foi possível excluir sua conta — tente de novo.',
    exportMyData: 'Exportar meus dados',
    saveAFileOf: 'Salve um arquivo com tudo, para restaurar depois',
    saveAFileOf2: 'Salve um arquivo com tudo',
    restoreFromAFile: 'Restaurar de um arquivo',
    addBackWhatsIn:
      'Traga de volta o que há numa exportação do Tern. O que já está aqui continua.',
    addBackWhatsIn2: 'Traga de volta o que há numa exportação do Tern',
    deleteMyData: 'Apagar meus dados',
    eraseEverythingYouveLogged:
      'Apaga tudo o que você registrou. Sua conta e o Tern Plus continuam.',
    eraseEverythingOnThis: 'Apaga tudo neste celular',
    deleteMyAccount: 'Excluir minha conta',
    closeYourAccountAnd: 'Encerra sua conta e apaga todos os seus dados',
  },
  logOutSection: {
    couldntLogOutPlease: 'Não foi possível sair — tente de novo.',
    notEverythingHasSynced: 'Nem tudo foi sincronizado',
    changesHaventReachedYour_one:
      '{{count}} alteração ainda não chegou à sua conta. Ela fica neste celular e sincroniza quando você entrar de novo.',
    changesHaventReachedYour_other:
      '{{count}} alterações ainda não chegaram à sua conta. Elas ficam neste celular e sincronizam quando você entrar de novo.',
    logOut: 'Sair',
    account: 'Conta',
    endThisSessionOn: 'Encerrar a sessão neste celular',
  },
  plusSection: {
    couldntOpenManageTern:
      'Não foi possível abrir {{store}} — gerencie o Tern Plus na página de assinaturas.',
    ternPlusIsOn: 'O Tern Plus está ativo',
    makeYourAccountTo:
      'Crie sua conta para começar a sincronizar seus dados. Para mudar de plano ou cancelar, vá até {{store}}.',
    makeAccount: 'Criar conta',
    open: 'Abrir {{store}}',
    manageTernPlus: 'Gerenciar Tern Plus',
    changePlanOrCancel:
      'Para mudar de plano ou cancelar, vá até {{store}}. Seus dados ficam de qualquer jeito: se o Plus acabar, eles continuam neste celular.',
    ternPlus: 'Tern Plus',
  },
  dataSettings: {
    accountAndData: 'Conta e dados',
    yourData: 'Seus dados',
    forAnAppointment: 'Para uma consulta',
    exportAndDelete: 'Exportar e apagar',
    healthDataConsent: 'Consentimento para dados de saúde',
    sampleDataIsntStored:
      'Os dados de exemplo não são guardados, então não há nada para exportar.',
  },
  backupFile: {
    ternData: 'Dados do Tern',
    saveYourTernData: 'Salvar seus dados do Tern',
  },
  calorieTargetsRow: {
    calorieMacroTargets: 'Metas de calorias e macros',
    macros: 'Macros',
    off: 'Desligado',
  },
  foodDisplayRow: {
    foodDisplay: 'Exibição da comida',
  },
  foodSettings: {
    food: 'Comida',
    trackFood: 'Registrar comida',
    theFoodTabMeals:
      'A aba Comida, as refeições em Hoje e os lembretes de refeição',
    mealsYouveLoggedAre:
      'As refeições que você registrou ficam guardadas e voltam se você ligar isto de novo.',
    reminders: 'Lembretes',
    justANudgeSo:
      'Só um toque para as refeições não passarem batido, sem nada para registrar. Como os outros lembretes, ficam em silêncio nos dias de descanso.',
    afterMeals: 'Depois das refeições',
    eachMealOnThe:
      'Cada refeição na aba Comida ganha um “Como foi?” assim que tiver algum alimento. É só para você rever depois e nunca afeta os pontos de rota.',
    digestion: 'Digestão',
    trackDigestion: 'Acompanhar digestão',
    rateEachOne: 'Registre cada evacuação e avalie como foi, de 1 a 5',
    digestionNote:
      'Aparece na página Comida e em Tendências, ao lado da sua fibra. Não rende waypoints, e desligar mantém o que você registrou.',
  },
  foodDisplay: {
    greekYogurtWithBerries: 'Iogurte grego com frutas vermelhas',
    turkeySandwich: 'Sanduíche de peru',
    grahamCrackers: 'Biscoito de maisena',
    foodDisplay: 'Exibição da comida',
    food: 'Comida',
    friendsFood: 'Comida do bando',
    hideFriendsFood: 'Esconder comida do bando',
    hidesTheRecipesFriends:
      'Esconde as receitas que o pessoal compartilha no bando',
    forWhenSeeingWhat:
      'Para quando ver o que os outros comem não estiver ajudando.',
    processingLabels: 'Rótulos de processamento',
    showProcessingLevel: 'Mostrar nível de processamento',
    colorAndNovaNumber:
      'Cor e número NOVA em cada alimento, e uma página nas barras de consumo',
    showNumberAsWell: 'Mostrar o número além da cor',
    recommendedReadableWithoutColor:
      'Recomendado — dá para ler sem distinguir cores',
    novaIsAFood:
      'A NOVA é uma escala da ciência dos alimentos sobre o quanto algo é processado — não uma medida de quão “bom” ele é. Desligue de vez se não for útil para você.',
    preview: 'Prévia',
    calories: 'Calorias',
    showCalorieCounts: 'Mostrar calorias',
    hideIfYoudRather: 'Esconda se preferir registrar refeições sem números',
    calorieTrackingIsOff:
      'O acompanhamento de calorias está desligado, então nenhum número de calorias aparece. Ligue em Ajustes → Comida → Metas de calorias e macros.',
    intakeBars: 'Barras de consumo',
    showIntakeBars: 'Mostrar barras de consumo',
    nutrientTotalsAtThe: 'Totais de nutrientes no topo da aba Comida.',
    yourProcessingLevelSplit:
      'A divisão por nível de processamento no topo da aba Comida.',
    ternNeverShowsExercise:
      'O Tern nunca trata exercício como forma de “recuperar” calorias, e não avisa quando você passa de uma meta.',
  },
  intakeBarsNote: {
    barsNeverTurnRed: 'As barras nunca ficam vermelhas nem dão avisos.',
    calorieZone: 'a zona de calorias',
    proteinMinimum: 'o mínimo de proteína',
    setYourUnderSettings:
      '{{plain}} Defina {{join}} em Ajustes → Comida → Metas de calorias e macros.',
  },
  healthData: {
    healthData: 'Dados de saúde',
    settings: 'Ajustes',
    lastSynced: 'Última sincronização: {{loggedAt}}',
    connected: 'Conectado',
    notConnected: 'Não conectado',
    notInstalled: 'O app {{healthApp}} não está instalado',
    needsUpdate: 'O app {{healthApp}} precisa de uma atualização',
    notAvailableOnThis: 'Indisponível neste celular',
    connectButton: 'Conectar',
    install: 'Instalar',
    update: 'Atualizar',
    connect: 'Conectar {{healthApp}}',
    installApp: 'Instalar {{healthApp}}',
    updateApp: 'Atualizar {{healthApp}}',
    installNote:
      'O Tern lê seus passos e treinos pelo app {{healthApp}}. Instale pelo Google Play e depois volte aqui para conectar.',
    updateNote:
      'Esta versão do app {{healthApp}} é antiga demais para o Tern ler. Atualize pelo Google Play e depois volte aqui.',
    withoutStepsMovementYou:
      'Sem passos, é o movimento registrado que transforma um dia em dia de meta.',
    noStepsTurnOn:
      'Sem passos? Ligue o movimento em Passos e atividade para os treinos registrados contarem para a sua meta.',
    whatTernReads: 'O que o Tern lê',
    steps: 'Passos',
    workouts: 'Treinos',
    stepsOff: 'Desligado. Os passos que você registra à mão continuam contando',
    sleep: 'Sono',
    sleepOff: 'Desligado. As noites que você registra à mão continuam contando',
    sleepWeek_one: '{{count}} noite na última semana',
    sleepWeek_other: '{{count}} noites na última semana',
    noSleepWeek: 'Nenhuma na última semana',
    sleepReadError: 'Não foi possível ler o sono: {{error}}',
    workoutsOff:
      'Desligado. O movimento que você registra à mão continua contando',
    needsPermission: 'O Tern ainda não pode ler estes dados',
    allowAccess: 'Permitir acesso',
    stepsWeek: '{{steps}} por dia na última semana',
    stepsToday: '{{steps}} até agora hoje',
    noStepsWeek: 'Nada lido do app {{healthApp}} na última semana',
    noStepsWeekIos:
      'Nada lido na última semana. Se o acesso do Tern foi negado, ligue Passos em {{healthAccessPath}}',
    openSettings: 'Abrir os Ajustes',
    workoutsWeek_one: '{{count}} treino na última semana, só leitura',
    workoutsWeek_other: '{{count}} treinos na última semana, só leitura',
    noWorkoutsWeek: 'Nenhum na última semana',
    workoutsNeedMovement: 'Contam como movimento quando ele está ligado',
    turnOnMovement: 'Ligar o movimento',
    syncNow: 'Sincronizar agora',
    synced: 'Sincronizado.',
    couldntSync: 'Não foi possível sincronizar — tente de novo.',
    notConnectedYet:
      'Sincronizado. Alguns dados ainda não têm permissão: toque em Permitir acesso embaixo deles.',
    openApp: 'Abrir {{healthApp}}',
    refusedSteps:
      'O app {{healthApp}} não permitiu os passos. Toque em Abrir {{healthApp}} para ativar Passos para o Tern.',
    refusedSleep:
      'O app {{healthApp}} não permitiu o sono. Toque em Abrir {{healthApp}} para ativar Sono para o Tern.',
    refusedWorkouts:
      'O app {{healthApp}} não permitiu os treinos. Toque em Abrir {{healthApp}} para ativar Exercício para o Tern.',
    ternOnlyReadsYour:
      'O Tern só lê seus passos, e seus treinos quando o movimento está ligado, e nunca compartilha seus dados de saúde com ninguém. Para desconectar, remova o acesso do Tern em {{healthAccessPath}}; tudo o que você registrou continua.',
  },
  medication: {
    stopTracking: 'Parar de acompanhar {{name}}?',
    itsHistoryIsRemoved: 'O histórico também é removido. Não dá para desfazer.',
    medication: 'Medicação',
    settings: 'Ajustes',
    optionalTernOnlyKeeps:
      'Opcional. O Tern só guarda se você tomou cada uma, nada sobre doses ou motivos. Toque numa medicação em Hoje para marcar como tomada. Toma alguma mais de uma vez por dia? Adicione de novo para cada horário.',
    addAnother: 'Adicionar outra',
    addAMedication: 'Adicionar uma medicação',
    nameEGVitamin: 'Nome, ex.: vitamina D',
    medicationName: 'Nome da medicação',
    youreTrackingTheMost:
      'Você já acompanha o máximo que o Tern comporta ({{maxCount}}).',
    nameOf: 'Nome de {{name}}',
    takeIt: 'Tomar',
    daily: 'Diário',
    weekly: 'Semanal',
    day: 'Dia',
    due: 'Horário',
    remindMe: 'Lembrar',
    at: '{{weekdayPlural}} às {{minutes}}',
    everyDayAt: 'Todo dia às {{minutes}}',
    noReminder: 'Sem lembrete',
    stopTracking2: 'Parar de acompanhar',
  },
  activitySummary: {
    restDays_one: '{{count}} dia de descanso',
    restDays_other: '{{count}} dias de descanso',
    noRestDays: 'sem dias de descanso',
    steps: '{{stepGoal}} passos',
    movementOn: 'movimento ligado',
  },
  dataSummary: {
    exportRestoreOrDelete: 'exportar, restaurar ou apagar',
    exportOrDelete: 'exportar ou apagar',
    synced: 'Sincronizado · {{does}}',
    onThisPhone: 'Neste celular · {{does}}',
  },
  foodSummary: {
    remindersToEat: 'Lembretes para comer',
    off: 'Desligado',
    cal: '{{calorieTarget}} kcal',
    macros: 'Macros {{macros}}',
    caloriesOff: 'Calorias desligadas',
  },
  medicationSummary: {
    tracked: '{{medications}} em acompanhamento',
    optional: 'Opcional',
  },
  sleepSummary: {
    off: 'Desligado',
    fromHealth: 'Do app {{healthApp}}',
    byHand: 'Registrado à mão',
  },
  sleepSettings: {
    sleep: 'Sono',
    trackSleep: 'Acompanhar o sono',
    fromHealthOrHand:
      'Do app {{healthApp}}, ou registrado à mão. Não vale pontos; está aí para você rever.',
    byHand: 'Registrado à mão. Não vale pontos; está aí para você rever.',
    healthData: 'Dados de saúde',
    readingFrom: 'Lendo o sono do app {{healthApp}}',
    notReadingFrom: 'Sem ler o sono do app {{healthApp}}',
  },
  moodSummary: {
    dailyCheckIn: 'Registro de humor diário',
    off: 'Desligado',
  },
  notesSummary: {
    onToday: 'Na aba Hoje',
    off: 'Desligado',
  },
  plusSummary: {
    syncedToYourAccount: 'Sincronizado com sua conta',
    keptOnThisPhone: 'Guardado neste celular',
    ternPlusIsOn: 'Tern Plus ativo · crie sua conta',
    learnAboutTernPlus: 'Conheça o Tern Plus',
    renewTernPlusTo: 'Renove o Tern Plus para sincronizar de novo',
    couldntCheckTernPlus: 'Não foi possível verificar o Tern Plus agora',
    ternPlusIncludedWith: 'Tern Plus · incluído na sua conta',
    ternPlusSupporter: 'Tern Plus Supporter',
    ternPlus: 'Tern Plus',
    thankYouForSupporting:
      'Obrigado por apoiar o Tern. Escolha a cor do seu rastro na Jornada, abaixo do mapa. ',
    renews: '{{name}} · renova em {{date}}',
    untilWontRenew: '{{name}} até {{date}} · sem renovação',
    changePlanOrCancel:
      '{{thanks}}Para mudar de plano ou cancelar, vá até {{store}}. Se o Plus acabar, seus dados continuam neste celular.',
  },
  settingsSummary: {
    on: 'Ativos: {{reminders}}',
    off: 'Desligados',
    stepsWord: 'passos',
    workoutsWord: 'treinos',
    sleepWord: 'sono',
    notReadingAnything: 'Sem leitura de dados',
    notConnected: 'Não conectado',
    notInstalled: 'Não instalado',
    needsUpdate: 'Precisa de uma atualização',
    notAvailable: 'Indisponível neste celular',
  },
  waterSummary: {
    aDay: '{{volume}} por dia',
    off: 'Desligado',
  },
  weightSummary: {
    off: 'Desligado',
    daily: 'Diário',
    weekly: 'Semanal',
    goal: '{{how}} · meta {{weight}}',
  },
  moodSettingsRows: {
    trackMoodAndStress: 'Registrar humor e estresse',
    aQuickDailyCheck: 'Um registro rápido todo dia, na aba Hoje',
  },
  moodSettings: {
    moodAndStress: 'Humor e estresse',
    reminder: 'Lembrete',
  },
  notesSettings: {
    notes: 'Notas',
    aFewWordsAbout: 'Algumas palavras sobre o seu dia, na aba Hoje',
    turningNotesOffHides:
      'Com as notas desligadas, elas somem de Hoje e Tendências. As que você escreveu ficam guardadas e voltam se você ligar de novo.',
  },
  remindersSettings: {
    meals: 'Refeições',
    isntTracked: '{{what}}: registro desligado',
    turnItOnTo: 'Ligue para configurar este lembrete',
    reminders: 'Lembretes',
    streak: 'Sequência',
    weighIn: 'Pesagem',
    weight: 'Peso',
    water: 'Água',
    moodCheckIn: 'Registro de humor',
    moodAndStress: 'Humor e estresse',
    aReminderStaysQuiet:
      'Um lembrete fica em silêncio quando você já fez o que ele pede no dia, como registrar todas as refeições, se pesar, chegar à meta de água, registrar o humor ou tomar uma medicação.',
  },
  restDays: {
    restDays: 'Dias de descanso',
    arcticTernsStopFor:
      'As andorinhas-do-mar-árticas param por semanas no meio da migração para descansar e se reabastecer. Aqui os dias de descanso funcionam do mesmo jeito: fazem parte da rota, não são uma pausa nela.',
    allowance: 'Cota',
    restDaysPerWeek: 'Dias de descanso por semana',
    unusedOnesDontCarry: 'Os que sobram não passam para a semana seguinte',
    autoDetect: 'Detecção automática',
    countAPastDay:
      'Conta um dia passado abaixo da meta como descanso, dentro da sua cota',
    whatARestDay: 'O que um dia de descanso faz',
    keepsYourStreak: 'Mantém sua sequência',
    theCountHoldsIt: 'A contagem se mantém; não aumenta',
    earns10Waypoints: 'Ganha 10 pontos de rota',
    restingCountsAsShowing:
      'Descansar conta como marcar presença. Continua sendo dia de descanso mesmo se você atingir a meta de passos ou de movimento, e você ganha também os pontos de rota da meta.',
    restingCountsAsShowing2:
      'Descansar conta como marcar presença. Continua sendo dia de descanso mesmo se você atingir a meta de passos, e você ganha também os pontos de rota da meta.',
    showsInDriftwood: 'Aparece em tom de madeira',
    distinctFromADay: 'Diferente de um dia abaixo da meta nos seus gráficos',
    streakFreezes: 'Protetores de sequência',
    noFreezesRightNow: 'Nenhum protetor no momento',
    freezesReady_one: '{{count}} protetor pronto',
    freezesReady_other: '{{count}} protetores prontos',
    heldForTheNext: 'Guardado para o próximo dia que quebraria sua sequência',
    earnOneEveryDays: 'Você ganha um a cada {{every}} dias',
    forEveryDaysIn:
      'A cada {{every}} dias seguidos em que você atinge a meta. Guarde até {{max}}.',
    usedForYou: 'Usado automaticamente',
    missADayAnd:
      'Se você perder um dia, um protetor cobre esse dia e sua sequência segue. Dias cobertos aparecem em azul.',
    whenRestDaysRun: 'Quando os dias de descanso acabam',
    runningOutOfRest:
      'Ficar sem dias de descanso nunca apaga seus pontos de rota nem seu histórico. Só a sequência recomeça, a não ser que um protetor cubra o dia.',
  },
  settings: {
    settings: 'Ajustes',
    tracking: 'Registros',
    stepsAndActivity: 'Passos e atividade',
    food: 'Comida',
    weight: 'Peso',
    water: 'Água',
    moodAndStress: 'Humor e estresse',
    sleep: 'Sono',
    notes: 'Notas',
    medication: 'Medicação',
    app: 'App',
    reminders: 'Lembretes',
    healthData: 'Dados de saúde',
    yourData: 'Seus dados',
    aboutTern: 'Sobre o Tern',
    nutritionDataFromOpen:
      'Dados nutricionais do Open Food Facts, usados sob a Open Database License, e do FoodData Central do USDA.',
  },
  stepGoal: {
    stepGoal: 'Meta de passos',
    basedOnYourHistory: 'Com base no seu histórico',
    steps: '{{average}} passos',
    /** `{{steps}}` is `steps`, in bold. */
    history:
      'Sua média foi de {{steps}} nos últimos {{days}} dias com dados de passos, e você atingiu a meta em {{goalDays}} deles.',
    historyWithMovement:
      'Sua média foi de {{steps}} nos últimos {{days}} dias com dados de passos, e você atingiu a meta em {{goalDays}} deles, com mais {{movedDays}} que viraram dias de meta pelo movimento.',
    onceTernHasA:
      'Quando o Tern tiver alguns dias de passos, seu histórico aparece aqui.',
    adjusting: 'Ajuste',
    suggestAdjustments: 'Sugerir ajustes',
    ternCanSuggestA:
      'O Tern pode sugerir uma nova meta com base nos seus passos dos últimos 30 dias',
    mostDaysLandBelow:
      'A maioria dos dias fica abaixo de {{stepGoal}}. Uma meta de {{suggestion}} pode parecer mais alcançável.',
    youveReachedYourGoal:
      'Você atingiu a meta em quase todos os dias ultimamente. Se quiser um pouco mais, que tal {{suggestion}}? Manter a meta atual também é ótimo.',
    use: 'Usar {{suggestion}}',
    changingYourGoalNever:
      'Mudar a meta nunca altera os dias passados. Escolha uma que você alcance na maioria dos dias.',
  },
  caloriesTab: {
    yourMacroPercentagesStay:
      'As porcentagens de macros continuam as mesmas quando você muda as calorias.',
    targetZone: 'Zona-alvo',
    low: 'Mínimo',
    high: 'Máximo',
    theRangeShownOn:
      'A faixa mostrada nas barras de consumo. Ela começa em torno da sua meta de calorias, e dá para definir a sua.',
  },
  adaptiveTargetCard: {
    adaptiveTarget: 'Meta adaptativa',
    adaptMyTarget: 'Adaptar minha meta',
    learnsHowMuchEnergy:
      'Aprende quanta energia você gasta com base no seu registro e na tendência de peso',
    needsWeightTracked: 'Precisa do registro de peso',
    aimingTo: 'Objetivo',
    workingItOut: 'Calculando…',
    learningYourEnergyUse: 'Aprendendo seu gasto de energia',
    ofDaysLoggedOf:
      '{{loggedDays}} de {{neededDays}} dias registrados · {{weighIns}} de {{neededWeighIns}} pesagens, nos últimos {{windowDays}} dias',
    untilThenYourTarget: 'Até lá, sua meta fica como você definiu.',
    youUseAboutA: 'Você gasta cerca de {{kcal}} por dia',
    lastDaysLoggedA:
      'Últimos {{windowDays}} dias: média de {{meanIntake}} registrados por dia, peso de tendência estável. Provavelmente entre {{low}} e {{high}}.',
    lastDaysLoggedA2:
      'Últimos {{windowDays}} dias: média de {{meanIntake}} registrados por dia, peso de tendência {{weight}} abaixo. Provavelmente entre {{low}} e {{high}}.',
    lastDaysLoggedA3:
      'Últimos {{windowDays}} dias: média de {{meanIntake}} registrados por dia, peso de tendência {{weight}} acima. Provavelmente entre {{low}} e {{high}}.',
    suggestedTarget: 'Meta sugerida: {{suggestion}}',
    use: 'Usar {{suggestion}}',
    yourTargetFitsYour: 'Por enquanto, sua meta combina com o seu objetivo.',
    howThisWorks: 'Como funciona',
    suggestionsChangeYourTarget:
      'As sugestões mudam sua meta em no máximo 100 por semana e nunca são aplicadas sozinhas. O exercício já está incluído aqui, então os treinos nunca somam calorias por conta própria.',
    howTheAdaptiveTarget: 'Como funciona a meta adaptativa',
    ternComparesWhatYouve:
      'O Tern compara o que você registrou nos últimos {{windowDays}} dias com a variação do seu peso de tendência, para calcular quanto você gasta de fato.',
    thatIncludesEverythingYou:
      'Isso inclui tudo o que você faz, de treinos a caminhadas, então costuma ser mais preciso que uma estimativa de qualquer atividade isolada.',
    itNeedsFullyLogged:
      'Ela precisa de {{minLoggedDays}} dias totalmente registrados entre os últimos {{windowDays}}, e de pelo menos {{minWeighIns}} pesagens. Dias sem nada registrado são ignorados. Ela nunca sugere menos de 1.200, nem perder mais de 1% do seu peso por semana.',
  },
  macrosTab: {
    intakeBars: 'Barras de consumo',
    proteinAsAMinimum: 'Proteína como meta mínima',
    somethingToReachNot: 'Algo a alcançar, não um limite',
    fiber: 'Fibra',
    includeFiber: 'Incluir fibra',
    gramsTowardAMinimum: 'Gramas por dia rumo a um mínimo, nunca um limite',
    dailyMinimum: 'Mínimo diário',
    grams: '{{grams}} g',
    lowerTheMinimum: 'Diminuir o mínimo de fibra',
    raiseTheMinimum: 'Aumentar o mínimo de fibra',
    followMyCalorieTarget: 'Seguir minha meta de calorias',
    fromYourCalorieTarget:
      'Definido pela sua meta de calorias: {{grams}} g de fibra a cada {{calories}} calorias. Se você mudar, fica onde você deixar.',
    useTheGuideline: 'Usar a recomendação usual',
    fromTheGuideline:
      'A recomendação usual, {{grams}} g de fibra a cada {{calories}} calorias, num dia de {{target}} calorias. Se você mudar, fica onde você deixar.',
  },
  targets: {
    calories: 'Calorias',
    macros: 'Macros',
    targets: 'Metas',
    trackCalories: 'Acompanhar calorias',
    aDailyCalorieTarget: 'Uma meta diária de calorias e a contagem de calorias',
    trackMacros: 'Acompanhar macros',
    proteinCarbAndFat: 'Metas de proteína, carboidrato e gordura',
    targetsAreAReference:
      'As metas são um ponto de referência, não um limite. O Tern não avisa quando você passa delas, e passar nunca afeta sua sequência nem seus pontos de rota.',
    mealsStillLogCalories:
      'As refeições continuam registrando calorias e macros em segundo plano — só não aparecem como meta.',
  },
  waterSettingsRows: {
    trackWater: 'Registrar água',
    logDrinksFromToday: 'Registre bebidas em Hoje ou na aba Comida',
    logDrinksFromToday2: 'Registre bebidas em Hoje',
    dailyGoal: 'Meta diária',
  },
  waterSettings: {
    water: 'Água',
    reminder: 'Lembrete',
  },
  weighInFrequencyRow: {
    howOften: 'Frequência',
    todayAsksForA: 'A aba Hoje pede o peso todo dia',
    todayAsksOnceA: 'A aba Hoje pede uma vez por semana',
    daily: 'Diária',
    weekly: 'Semanal',
  },
  weightSettingsRows: {
    trackWeight: 'Registrar peso',
    todayAsksYouTo: 'A aba Hoje pede sua pesagem',
    goalWeight: 'Meta de peso',
    optionalNoGoalLine: 'Opcional. Sem ela, nenhuma linha de meta aparece',
    shownAsALine: 'Aparece como uma linha na sua tendência',
    setAGoal: 'Definir uma meta',
    removeGoalWeight: 'Remover meta de peso',
  },
  weightSettings: {
    weight: 'Peso',
    reminder: 'Lembrete',
  },
};
