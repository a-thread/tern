import type { shared as en } from '../en/shared';
import type { Messages } from '../messages';

export const shared: Messages<typeof en> = {
  /** Inside a sentence: "No lunch today". */
  when: { today: 'hoje', yesterday: 'ontem' },
  /** Joining a list: "walk and swim". */
  list: {
    and: '{{first}} e {{next}}',
    or: '{{first}} ou {{next}}',
    comma: '{{first}}, {{next}}',
  },
  action: {
    remove: 'Remover',
    undo: 'Desfazer',
    notNow: 'Agora não',
    cancel: 'Cancelar',
    save: 'Salvar',
    close: 'Fechar',
    back: 'Voltar',
    add: 'Adicionar',
    done: 'Pronto',
    less: 'Menos',
    more: 'Mais',
  },
  tabHeader: { settings: 'Ajustes' },
  paceReason: {
    losing: 'Você está perdendo cerca de {{amount}} por semana.',
    gaining: 'Você está ganhando cerca de {{amount}} por semana.',
    steady: 'Seu peso está mais ou menos estável.',
    aimLose: 'Este objetivo é perder cerca de {{amount}} por semana.',
    aimSteady: 'Este objetivo é manter o peso.',
    aimGain: 'Este objetivo é ganhar cerca de {{amount}} por semana.',
  },
  calorieTargetPicker: {
    caloriesPerDay: 'calorias por dia',
  },
  intakeInfoSheet: {
    close: 'Fechar',
  },
  intakeInfoCopy: {
    aboutYourTargetZone: 'Sobre sua zona-alvo',
    aRangeToLand:
      'Uma faixa para alcançar ao longo do dia, não um limite a não ultrapassar.',
    theZoneStartsAround:
      'A zona fica em torno da sua meta de calorias, cerca de 15% para cada lado. Dá para ajustar em Metas de calorias e macros.',
    beingBelowOrAbove:
      'Ficar abaixo ou acima dela é só informação. O Tern nunca dá alertas, e isso não afeta sua sequência nem seus pontos de rota.',
    changeTheZone: 'Mudar a zona',
    aboutYourMacroTargets: 'Sobre suas metas de macros',
    targetsAreAReference: 'As metas são uma referência, não um limite.',
    proteinIsAMinimum:
      'A proteína é um mínimo a alcançar: a barra tem uma marca na sua meta e continua enchendo depois dela. Carboidratos e gordura são guias para ir enchendo.',
    proteinCarbsAndFat:
      'Proteína, carboidratos e gordura são guias para ir enchendo.',
    manyFoodsDontListFiber:
      'Muitos alimentos não informam a fibra, então um + no seu total quer dizer que pode haver mais.',
    yourSplit:
      'Sua distribuição é {{protein}}% proteína, {{carbs}}% carboidratos e {{fat}}% gordura: a parte da energia das suas metas que vem de cada um.',
    fiberFromCalories:
      'A fibra também é um mínimo: {{grams}} g, pela sua meta de calorias.',
    fiberFromGuideline:
      'A fibra também é um mínimo: {{grams}} g, pela recomendação usual.',
    fiberByHand: 'A fibra também é um mínimo: {{grams}} g, que você definiu.',
    changeYourTargets: 'Mudar suas metas',
  },
  intakeBars: {
    protein: 'Proteína',
    carbs: 'Carboidratos',
    fat: 'Gordura',
    fiber: 'Fibra',
    sNutrition: 'Nutrição · {{dayWord}}',
    sPlan: 'Plano · {{dayWord}}',
    calories: 'Calorias',
    aboutYourTargetZone: 'Sobre sua zona-alvo',
    targetZone: 'Zona-alvo',
    cal: '{{calories}} kcal',
    withinYourZone: 'Dentro da sua zona',
    belowYourZoneSo: 'Abaixo da sua zona até agora',
    aboveYourZone: 'Acima da sua zona',
    processingLevels: 'Níveis de processamento',
    aboutNovaProcessingLevels: 'Sobre os níveis de processamento NOVA',
    cal2: '{{calories}} kcal · {{percent}}%',
    macros: 'Macros',
    aboutYourMacroTargets: 'Sobre suas metas de macros',
    theBarsShowEach:
      'Cada barra é a parte de um grupo na comida do dia, pela energia (ou pelas porções). Não há meta. Os níveis vêm do Open Food Facts, e dá para mudar o de qualquer alimento.',
    ofGrams: ' de {{target}} g',
  },
  loadingBird: {
    loading: 'Carregando',
  },
  customSplitSheet: {
    customSplit: 'Divisão personalizada',
    close: 'Fechar',
    lower: 'Diminuir {{macro}}',
    raise: 'Aumentar {{macro}}',
    total: 'Total',
    totalMustEqual100: 'O total precisa somar 100%',
    update: 'Atualizar',
  },
  macroSplitPicker: {
    macroSplit: 'Divisão de macros',
    custom: 'Personalizada',
    setYourOwnSplit: 'Defina sua própria divisão',
    gramTargetsAssumeAbout:
      'As metas em gramas consideram cerca de {{calorieTarget}} calorias por dia: {{protein}} g de proteína, {{carbs}} g de carboidratos, {{fat}} g de gordura.',
  },
  macroLabel: {
    protein: 'Proteína',
    carbs: 'Carboidratos',
    fat: 'Gordura',
  },
  mealCheckInToggleRow: {
    askHowMealsWent: 'Perguntar como foram as refeições',
    aQuickNoteOn: 'Uma nota rápida sobre a fome e como você se sente',
  },
  foodTypeInfo: {
    foodInItsNatural:
      'Natural, ou só cozido, congelado ou seco. Básicos de cozinha como óleo, manteiga e farinha também contam.',
    freshOrFrozenFruit:
      'Frutas, legumes, ovos, carnes e peixes sem tempero, leite, arroz, aveia, feijão.',
    wholeFoodsWithSalt:
      'Alimentos naturais com sal, açúcar ou óleo, ou enlatados, curados ou fermentados.',
    freshBakedBreadCheese:
      'Pão de padaria, queijo, feijão em lata, atum em lata, presunto, castanhas salgadas.',
    industrialProductsUsuallyWith:
      'Feitos com ingredientes que você não usaria em casa, como emulsificantes ou adoçantes.',
    softDrinksPackagedSnacks:
      'Refrigerantes, salgadinhos embalados, cereais adoçados, macarrão instantâneo, salsichas.',
  },
  novaInfoSheet: {
    aboutProcessingLevels: 'Sobre os níveis de processamento',
    close: 'Fechar',
    novaIsAFood:
      'NOVA mostra o quanto um alimento é processado. Descreve o alimento, não diz se você deve comê-lo.',
    nova: '{{label}} · NOVA {{levels}}',
    forExample: 'Por exemplo: ',
  },
  popupCard: {
    close: 'Fechar',
    seeYourJourney: 'Ver sua jornada ›',
  },
  stepGoalSlider: {
    stepsPerDay: 'passos por dia',
    dailyStepGoal: 'Meta diária de passos',
    steps: '{{shown}} passos',
    steps2: '{{steps}} passos',
  },
  tipOverlay: {
    of: '{{position}} de {{total}}',
    ofSkipTips: '{{position}} de {{total}} · Pular dicas',
    gotIt: 'Entendi',
  },
  bottomSheet: {
    close: 'Fechar',
  },
  sheetChrome: {
    cancel: 'Cancelar',
    back: 'Voltar',
  },
  waterGlass: {
    glassPercentFull: 'Copo {{percent}} por cento cheio',
  },
  waterMessage: {
    goalReachedNicelyDone: 'Meta atingida. Mandou bem.',
    aFreshGlassWhenever: 'Mais um copo, quando você quiser.',
    nearlyThere: 'Quase lá.',
    overHalfway: 'Mais da metade.',
    offToAGood: 'Começou bem.',
    theFirstSipsCount: 'Os primeiros goles contam.',
  },
  waterCard: {
    enterAnAmountUp:
      'Digite uma quantidade de até {{toDisplayVolume}} {{volumeLabel}}.',
    ofPastYourGoal: 'de {{volume}} · {{volume2}} acima da meta',
    of: 'de {{volume}} · {{waterMessage}}',
    water: 'Água',
    of2: '{{volume}} de {{volume2}}',
    goalReachedNicelyDone: 'Meta atingida. Mandou bem.',
    addOfWater: 'Adicionar {{volume}} de água',
    addAnotherAmountOf: 'Adicionar outra quantidade de água',
    other: 'Outra',
    amountIn: 'Quantidade em {{volumeLabel}}',
    amountOfWaterIn: 'Quantidade de água em {{volumeLabel}}',
    add: 'Adicionar',
    undoLast: 'Desfazer o último ({{volume}})',
  },
  weightTrend: {
    goal: 'meta {{number}}',
  },
  zoneStepper: {
    minimum: 'mínimo',
    maximum: 'máximo',
    lowerTheZone: 'Diminuir o {{label}} da zona',
    raiseTheZone: 'Aumentar o {{label}} da zona',
  },
  useConnectHealth: {
    isConnected: 'O app {{healthApp}} está conectado.',
    isConnectedAllowTern:
      'O app {{healthApp}} está conectado. Para contar os treinos, permita que o Tern os leia no app {{healthApp}}.',
    isntAvailableOnThis:
      'O app {{healthApp}} não está disponível neste aparelho.',
    ternStillNeedsPermission:
      'O Tern ainda precisa de permissão para ler seus passos.',
    couldntConnectPleaseTry:
      'Não foi possível conectar o app {{healthApp}} — tente de novo.',
  },
  confirm: {
    cancel: 'Cancelar',
  },
  healthApp: {
    /** What the phone's health app is called: Apple's is "Salud" in Spanish, "Saúde" in Portuguese. */
    apple: 'Saúde',
    google: 'Conexão Saúde',
    settingsHealthDataAccess:
      'Ajustes > Saúde > Acesso a Dados e Dispositivos > Tern',
  },
  storeApp: {
    googlePlay: 'Google Play',
    theAppStore: 'a App Store',
  },
};
