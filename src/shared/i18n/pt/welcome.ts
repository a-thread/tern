import type { welcome as en } from '../en/welcome';
import type { Messages } from '../messages';

export const welcome: Messages<typeof en> = {
  account: {
    syncedAndBackedUp:
      'Sincronizado e com backup: perder o celular não apaga nada',
    theSameTernOn: 'O mesmo Tern em mais de um celular',
    yoursNoAdsAnd: 'Seus dados são seus: sem anúncios, nada vendido',
    keepYourDataSafe: 'Mantenha seus dados seguros',
    youCanUseTern:
      'Você pode usar o Tern sem conta. Crie uma com o Tern Plus para fazer backup dos seus dados e usar o Tern em outros celulares.',
    createAnAccount: 'Criar uma conta',
    iAlreadyHaveAn: 'Já tenho uma conta',
    skip: 'Pular',
    keepOnThisPhone: 'Manter neste celular',
  },
  calorieTarget: {
    yourDailyCalorieTarget: 'Sua meta diária de calorias',
    aStartingPointYou: 'Um ponto de partida. Você pode mudar quando quiser.',
    showIt: 'Mostrar',
    showIntakeBars: 'Mostrar barras de consumo',
    caloriesAgainstASoft:
      'Calorias em relação a uma zona flexível em Comida e Hoje',
    adaptMyTarget: 'Adaptar minha meta',
    learnsHowMuchEnergy:
      'Aprende quanta energia você gasta a partir do seu registro e da tendência de peso',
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
      'Escolha o que acompanhar. As metas são só referência e nunca afetam seus pontos de rota.',
    trackCalories: 'Acompanhar calorias',
    aDailyCalorieTarget: 'Uma meta diária de calorias e a contagem de calorias',
    trackMacros: 'Acompanhar macros',
    proteinCarbAndFat: 'Metas de proteína, carboidrato e gordura',
    justWhatYouAte: 'Só o que você comeu e quando, sem números.',
  },
  intro: {
    waypointsForLoggingMoving:
      'Pontos de rota por registrar, se movimentar e descansar',
    restDaysKeepYour: 'Dias de descanso mantêm sua sequência',
    targetsAreGuidesNothing:
      'Metas são guias: nada é sinalizado, nem acima nem abaixo',
    progressAnswersToYour: 'O progresso segue o seu ritmo',
    aMinuteOfSetup: 'Um minuto de configuração, e Hoje é todo seu.',
    getStarted: 'Começar',
    skipSetup: 'Pular configuração',
    iAlreadyHaveAn: 'Já tenho uma conta',
  },
  macroTargets: {
    yourMacroTargets: 'Suas metas de macros',
    aStartingPointYou: 'Um ponto de partida. Você pode mudar quando quiser.',
    showIt: 'Mostrar',
    showIntakeBars: 'Mostrar barras de consumo',
    proteinCarbsAndFat:
      'Proteína, carboidratos e gordura em relação às suas metas em Comida e Hoje',
    proteinAsAMinimum: 'Proteína como mínimo',
    somethingToReachNot: 'Algo a alcançar, não um limite',
  },
  remindersStep: {
    aNudgeNowAnd: 'Um lembrete de vez em quando?',
    remindersGoQuietOnce:
      'Os lembretes silenciam quando algo já foi feito, e nos dias de descanso.',
    turnOnReminders: 'Ativar lembretes',
    mealReminders: 'Lembretes de refeição',
    ifAMealIs: '{{meals}}, se uma refeição ainda estiver em aberto',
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
    countStepsWithoutTyping: 'Conte os passos sem precisar digitar',
    connect: 'Conectar {{healthApp}}',
    connect2: 'Conectar',
    dailyStepGoal: 'Meta diária de passos',
  },
  targetZone: {
    yourTargetZone: 'Sua zona-alvo',
    theRangeShownOn:
      'A faixa mostrada nas suas barras de consumo. Ficar acima ou abaixo dela é só informação, e nunca é sinalizado.',
    zoneFromToCalories: 'Zona de {{min}} a {{max}} calorias',
    low: 'Mínimo',
    high: 'Máximo',
    itStarts15Either:
      'Começa 15% abaixo e 15% acima da sua meta. Pule para que ela continue acompanhando sua meta.',
  },
  track: {
    whatToKeepTrack: 'O que acompanhar',
    pickAFewYou: 'Escolha alguns. Você pode mudar tudo isso em Ajustes.',
    alongsideYourSteps: 'Junto com seus passos',
    food: 'Comida',
    mealsWithCaloriesAnd: 'Refeições, com ou sem calorias e macros',
    weight: 'Peso',
    shownAsAWeekly: 'Mostrado como tendência semanal',
    water: 'Água',
    glassesThroughTheDay: 'Copos ao longo do dia',
    moodAndStress: 'Humor e estresse',
    aShortDailyCheck: 'Um registro de humor rápido por dia',
    movement: 'Movimento',
    swimsRidesLiftingAnd:
      'Natação, pedal, musculação e aulas que os passos não captam',
    stepsAreAlwaysPart:
      'Os passos sempre fazem parte do Tern. Movimento é um segundo caminho para um dia de meta.',
    units: 'Unidades',
    poundsOunces: 'Libras, onças',
    kilogramsMl: 'Quilos, ml',
  },
};
