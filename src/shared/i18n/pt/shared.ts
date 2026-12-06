import type { shared as en } from '../en/shared';
import type { Messages } from '../messages';

export const shared: Messages<typeof en> = {
  /** Inside a sentence: "No lunch today". */
  when: { today: 'hoje', yesterday: 'ontem' },
  /** Joining a list: "walk and swim". */
  list: { and: '{{first}} e {{next}}', or: '{{first}} ou {{next}}' },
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
  calorieTargetPicker: {
    caloriesPerDay: 'calorias por dia',
  },
  intakeInfoSheet: {
    close: 'Fechar',
  },
  intakeInfoCopy: {
    aboutYourTargetZone: 'Sobre sua zona-alvo',
    aRangeToLand:
      'Uma faixa para alcançar ao longo do dia, não uma linha para ficar abaixo.',
    theZoneStartsAround:
      'A zona fica em torno da sua meta de calorias, cerca de 15% para cada lado. Você pode definir a sua em Metas de calorias e macros.',
    beingBelowOrAbove:
      'Ficar abaixo ou acima dela é só uma informação. O Tern nunca dá avisos, e isso não afeta sua sequência nem seus pontos de rota.',
    changeTheZone: 'Mudar a zona',
    aboutYourMacroTargets: 'Sobre suas metas de macros',
    targetsAreAReference: 'As metas são uma referência, não um limite.',
    proteinIsAMinimum:
      'A proteína é um mínimo a alcançar, então a barra dela tem uma marca na sua meta e continua enchendo depois dela. Carboidratos e gordura são guias para ir enchendo.',
    proteinCarbsAndFat:
      'Proteína, carboidratos e gordura são todos guias para ir enchendo.',
    thePercentagesAreYour:
      'As porcentagens são a sua divisão: a parte da energia das suas metas que vem de cada macro. Mude a divisão, ou escolha uma predefinida, em Ajustes e depois Metas de calorias e macros.',
  },
  intakeBars: {
    protein: 'Proteína',
    carbs: 'Carboidratos',
    fat: 'Gordura',
    sNutrition: 'Nutrição · {{dayWord}}',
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
    min: ' (mín.)',
    theBarsShowEach:
      'As barras mostram a parte de cada grupo na comida do dia, ponderada pela energia (ou pelas porções, quando você não acompanha calorias). Não há meta. Os níveis vêm do Open Food Facts, e você pode mudar o de qualquer alimento.',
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
    totalMustEqual100: 'O total precisa dar 100%',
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
    aQuickNoteOn: 'Uma anotação rápida sobre a saciedade e como você se sente',
  },
  foodTypeInfo: {
    foodInItsNatural:
      'Alimentos no estado natural, ou só cozidos, congelados ou secos. Ingredientes básicos de cozinha, como óleo, manteiga, açúcar e farinha, também contam como naturais.',
    freshOrFrozenFruit:
      'Frutas, legumes e verduras frescos ou congelados, ovos, carnes e peixes sem tempero, leite, iogurte natural, arroz, aveia, feijão seco, castanhas sem sal, café e chá.',
    wholeFoodsWithSalt:
      'Alimentos naturais com sal, açúcar ou óleo, ou enlatados, curados, fermentados ou assados de forma simples.',
    freshBakedBreadCheese:
      'Pão fresco de padaria, queijo, feijão e legumes em lata, atum em lata, salmão defumado, presunto, castanhas salgadas e kimchi.',
    industrialProductsUsuallyWith:
      'Produtos industriais, geralmente com ingredientes que você não usaria em casa, como emulsificantes, aromatizantes ou adoçantes.',
    softDrinksPackagedSnacks:
      'Refrigerantes, salgadinhos e doces embalados, cereais adoçados, macarrão instantâneo, nuggets, salsichas, iogurte com sabor e a maioria dos pães de pacote.',
  },
  novaInfoSheet: {
    aboutProcessingLevels: 'Sobre os níveis de processamento',
    close: 'Fechar',
    novaIsAFood:
      'NOVA é uma escala científica que mostra o quanto um alimento é processado. O Tern agrupa a escala em três tipos de alimento. Eles descrevem o alimento, não dizem se você deve comê-lo.',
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
    goalReachedNicelyDone: 'Meta alcançada. Muito bem.',
    aFreshGlassWhenever: 'Mais um copo, quando você quiser.',
    nearlyThere: 'Quase lá.',
    overHalfway: 'Mais da metade.',
    offToAGood: 'Um bom começo.',
    theFirstSipsCount: 'Os primeiros goles contam.',
  },
  waterCard: {
    enterAnAmountUp:
      'Digite uma quantidade de até {{toDisplayVolume}} {{volumeLabel}}.',
    ofPastYourGoal: 'de {{volume}} · {{volume2}} além da sua meta',
    of: 'de {{volume}} · {{waterMessage}}',
    water: 'Água',
    of2: '{{volume}} de {{volume2}}',
    goalReachedNicelyDone: 'Meta alcançada. Muito bem.',
    addOfWater: 'Adicionar {{volume}} de água',
    addAnotherAmountOf: 'Adicionar outra quantidade de água',
    other: 'Outra',
    amountIn: 'Quantidade em {{volumeLabel}}',
    amountOfWaterIn: 'Quantidade de água em {{volumeLabel}}',
    add: 'Adicionar',
    undoLast: 'Desfazer a última ({{volume}})',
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
