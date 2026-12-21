import type { welcome as en } from '../en/welcome';
import type { Messages } from '../messages';

export const welcome: Messages<typeof en> = {
  account: {
    onlineFoodSearch: 'Encontre produtos embalados e mais pelo nome',
    targetThatLearns: 'Uma meta de calorias que aprende com o seu registro',
    ternariesWithFriends: 'Voe uma ave compartilhada com amigos',
    ternPlusIsOn: 'O Tern Plus está ativo',
    getMoreFromTern: 'Aproveite mais o Tern',
    makeAnAccountToSync: 'Crie uma conta para sincronizar e voar com amigos, ou continue neste telefone.',
    trackingIsFree: 'Registrar é grátis e fica neste telefone. O Tern Plus adiciona:',
    seeTernPlus: 'Ver o Tern Plus',
    theSameTernOn: 'O mesmo Tern em mais de um celular',
    createAnAccount: 'Criar uma conta',
    iAlreadyHaveAn: 'Já tenho uma conta',
    skip: 'Pular',
    keepOnThisPhone: 'Manter neste celular',
  },
  calorieTarget: {
    yourDailyCalorieTarget: 'Sua meta diária de calorias',
    aStartingPointYou: 'Um ponto de partida. Dá para mudar quando quiser.',
    showIt: 'Mostrar',
    showIntakeBars: 'Mostrar barras de consumo',
    caloriesAgainstASoft: 'Calorias numa zona flexível, em Comida e Hoje',
    adaptMyTarget: 'Adaptar minha meta',
    learnsHowMuchEnergy:
      'Aprende quanta energia você gasta com base no seu registro e na tendência de peso',
    aimingTo: 'Objetivo',
  },
  wizardStep: {
    skip: 'Pular',
    next: 'Próximo',
    stepOf: 'Etapa {{step}} de {{steps}}',
  },
  foodStyle: {
    foodLoggingOptions: 'Opções de registro de comida',
    pickWhatToTrack:
      'Escolha o que acompanhar. As metas são só uma referência e nunca afetam seus pontos de rota.',
    trackCalories: 'Acompanhar calorias',
    aDailyCalorieTarget: 'Uma meta diária e a contagem de calorias',
    trackMacros: 'Acompanhar macros',
    proteinCarbAndFat: 'Metas de proteína, carboidrato e gordura',
    justWhatYouAte: 'Só o que você comeu e quando, sem números.',
  },
  intro: {
    waypointsForLoggingMoving:
      'Pontos de rota quando você registra, se movimenta ou descansa',
    restDaysKeepYour: 'Dias de descanso mantêm sua sequência',
    targetsAreGuidesNothing:
      'Metas são só um guia: nada é apontado, nem acima nem abaixo',
    progressAnswersToYour: 'O progresso segue o seu ritmo',
    aMinuteOfSetup: 'Um minuto para configurar e pronto: Hoje é todo seu.',
    getStarted: 'Começar',
    skipSetup: 'Pular configuração',
    iAlreadyHaveAn: 'Já tenho uma conta',
  },
  macroTargets: {
    yourMacroTargets: 'Suas metas de macros',
    aStartingPointYou: 'Um ponto de partida. Dá para mudar quando quiser.',
    showIt: 'Mostrar',
    showIntakeBars: 'Mostrar barras de consumo',
    proteinCarbsAndFat:
      'Proteína, carboidratos e gordura comparados às suas metas, em Comida e Hoje',
    proteinAsAMinimum: 'Proteína como meta mínima',
    somethingToReachNot: 'Algo a alcançar, não um limite',
  },
  remindersStep: {
    aNudgeNowAnd: 'Um lembrete de vez em quando?',
    remindersGoQuietOnce:
      'Os lembretes ficam em silêncio quando algo já foi feito e nos dias de descanso.',
    turnOnReminders: 'Ativar lembretes',
    mealReminders: 'Lembretes de refeição',
    ifAMealIs: '{{meals}}, se a refeição ainda não foi registrada',
    remindersToEat: 'Lembretes para comer',
    withNothingToLog: '{{eat}}, sem nada para registrar',
    weighInReminder: 'Lembrete de pesagem',
  },
  steps: {
    stepsComeFromYour: 'Os passos vêm do seu celular',
    ternReadsYourSteps:
      'O Tern lê seus passos e treinos do app {{healthApp}} e nunca os compartilha.',
    ternReadsYourSteps2:
      'O Tern lê seus passos do app {{healthApp}} e nunca os compartilha.',
    connected: 'Conectado',
    countStepsWithoutTyping: 'Passos contados sem precisar digitar',
    connect: 'Conectar {{healthApp}}',
    connect2: 'Conectar',
    install: 'Instalar {{healthApp}}',
    install2: 'Instalar',
    update: 'Atualizar {{healthApp}}',
    update2: 'Atualizar',
    installFirst: 'Instale para contar passos sem digitar',
    updateFirst: 'Atualize para contar passos sem digitar',
    dailyStepGoal: 'Meta diária de passos',
  },
  targetZone: {
    yourTargetZone: 'Sua zona-alvo',
    theRangeShownOn:
      'A faixa mostrada nas suas barras de consumo. Ficar acima ou abaixo é só informação, nunca um alerta.',
    zoneFromToCalories: 'Zona de {{min}} a {{max}} calorias',
    low: 'Mínimo',
    high: 'Máximo',
    itStarts15Either:
      'Ela começa 15% abaixo e 15% acima da meta. Se pular esta etapa, ela acompanha a meta automaticamente.',
  },
  track: {
    whatToKeepTrack: 'O que acompanhar',
    pickAFewYou: 'Escolha alguns. Dá para mudar tudo isso em Ajustes.',
    alongsideYourSteps: 'Junto com seus passos',
    food: 'Comida',
    mealsWithCaloriesAnd: 'Refeições, com ou sem calorias e macros',
    weight: 'Peso',
    shownAsAWeekly: 'Mostrado como tendência semanal',
    water: 'Água',
    glassesThroughTheDay: 'Copos ao longo do dia',
    moodAndStress: 'Humor e estresse',
    aShortDailyCheck: 'Um registro de humor rápido por dia',
    sleep: 'Sono',
    fromARingOrWatch: 'De um anel ou relógio, ou registrado à mão',
    movement: 'Movimento',
    swimsRidesLiftingAnd:
      'Natação, pedal, musculação e aulas que os passos não contam',
    stepsAreAlwaysPart:
      'Os passos sempre fazem parte do Tern. O movimento é outro caminho para um dia de meta.',
    units: 'Unidades',
    poundsOunces: 'Libras, onças',
    kilogramsMl: 'Quilos, ml',
  },
};
