import type { trends as en } from '../en/trends';
import type { Messages } from '../messages';

export const trends: Messages<typeof en> = {
  title: 'Tendências',
  noise: 'As médias suavizam a variação do dia a dia.',
  noiseWithWeight:
    'As médias suavizam a variação do dia a dia. Mudanças de peso de um dia para o outro são quase sempre água e raramente significam algo.',
  dailyAverage: 'média diária {{range}}',
  lastDays: 'Últimos {{days}} dias',
  lastSixMonths: 'Últimos 6 meses',

  range: {
    tab: { week: 'Semana', month: 'Mês', sixMonths: '6 meses', all: 'Tudo' },
    inWords: {
      week: 'nos últimos 7 dias',
      month: 'nos últimos 30 dias',
      sixMonths: 'nos últimos 6 meses',
    },
  },

  /** Chart legends, and what a tapped day reads as. */
  legend: {
    goal: 'meta',
    note: 'nota',
    trend: 'tendência',
    dailyRange: 'variação diária',
  },
  day: {
    goal: 'meta atingida',
    partial: 'parcial',
    rest: 'descanso',
    frozen: 'protetor',
    none: 'sem passos',
  },
  tappedDay: {
    goal: 'meta atingida',
    partial: 'parcial',
    rest: 'dia de descanso',
    frozen: 'coberto por um protetor de sequência',
    none: 'sem passos',
  },

  consistency: {
    title: 'Constância',
    longestStreak_one: 'Sua maior sequência neste período é de {{count}} dia.',
    longestStreak_other:
      'Sua maior sequência neste período é de {{count}} dias.',
  },

  steps: {
    title: 'Passos',
    value: '{{steps}} passos',
    valueADay: '{{steps}} passos por dia',
    readingOff:
      'A leitura de passos está desligada. Ative em Ajustes → Dados de saúde para ver isto.',
    connect:
      'Conecte os dados de passos em Ajustes → Dados de saúde para ver isto.',
    unavailable: 'Não dá para ler os passos neste celular.',
    goalDays: 'dias de meta',
    restDays: 'dias de descanso',
    longestStreak: 'maior sequência',
    strongest: '{{steps}} passos — seu dia mais ativo',
    quietest: '{{steps}} passos — seu dia mais tranquilo',
    note: 'Padrões como esses são só informação — úteis para planejar, não um motivo para se forçar num dia mais lento.',
  },

  weight: {
    title: 'Peso',
    trend: 'Tendência',
    trendLastMonth: 'Tendência · último mês',
    trendWithGoal: 'Tendência · meta {{goal}}',
    fromGoal: 'A {{amount}} da meta',
    point: 'tendência {{weight}}',
    noChange: 'Sem mudança',
    band: 'A faixa sombreada mostra uma oscilação típica do dia a dia: variação normal, não mudança.',
    bandWidth:
      'A faixa sombreada mostra uma oscilação típica do dia a dia, de cerca de {{width}}. É variação normal, não mudança.',
    emptyTitle: 'Ainda não há pesagens suficientes aqui',
    emptyLongerRange:
      'Registre pelo menos duas pesagens neste período para ver uma tendência. Experimente um período maior.',
    emptyLogMore:
      'Registre pelo menos duas pesagens neste período para ver uma tendência. Assim o Tern consegue traçar uma linha que filtra a variação diária.',
    entries: 'Registros',
    noEntries: 'Nenhum registro ainda',
    logFirst: 'Registre seu primeiro peso em Hoje',
    note: 'O peso varia por muitos motivos — sono, sal, hidratação, hora do dia. A linha de tendência é a parte que vale acompanhar.',
  },

  food: {
    calories: 'Calorias',
    macros: 'Macros',
    protein: 'proteína',
    carbs: 'carboidratos',
    fat: 'gordura',
    average: 'média diária · últimos {{days}} dias',
    none: 'nada registrado ainda',
    target: 'meta {{calories}}',
  },

  energy: {
    title: 'Estimativa de energia',
    perDay: '{{calories}} por dia',
    period: 'o que você parece gastar · últimas {{weeks}} semanas',
    learning:
      'ainda aprendendo: precisa de {{days}} dias registrados e {{weighIns}} pesagens',
    chart: 'Gasto estimado de energia e consumo registrado por semana',
    weekUse: 'gasto {{calories}}',
    weekLogged: 'registrado {{calories}}',
    legendUse: 'o que você parece gastar',
    legendLogged: 'consumo registrado',
  },

  movement: {
    title: 'Minutos ativos',
    minutes: '{{minutes}} min',
    minutesInAll: '{{minutes}} min no total',
    distanceInAll: '{{distance}} no total',
    none: 'nenhum movimento registrado ainda',
    average:
      'por dia, em média, {{range}} · dia de meta a partir de {{goal}} min',
  },

  water: {
    title: 'Água',
    valueADay: '{{amount}} por dia',
    none: 'nenhuma água registrada ainda',
    average: 'média diária {{range}} · meta {{goal}}',
  },

  mood: {
    title: 'Humor e estresse',
    none: 'Nenhum registro de humor neste período ainda.',
    average: 'média {{range}} · de 1 a 10',
    figure: { mood: 'Humor {{score}}', stress: 'Estresse {{score}}' },
    point: { mood: 'humor {{score}}', stress: 'estresse {{score}}' },
  },

  digestion: {
    title: 'Digestão',
    none: 'Nenhum registro neste período ainda.',
    figure: '{{rating}} · {{word}}',
    average_one: '{{count}} registro {{range}} · média de 5',
    average_other: '{{count}} registros {{range}} · média de 5',
    point: 'avaliada {{rating}}',
    fiberADay: 'fibra por dia · últimos {{days}} dias',
  },
  sleep: {
    title: 'Sono',
    none: 'Ainda não há noites neste período.',
    aNight: '{{length}} por noite',
    usually_one:
      'Costuma dormir por volta das {{time}} · {{count}} noite {{range}}',
    usually_other:
      'Costuma dormir por volta das {{time}} · {{count}} noites {{range}}',
    chart:
      'Sono, {{length}} por noite em média, geralmente a partir das {{time}}',
    usuallyRated_one:
      'Costuma dormir por volta das {{time}} · {{count}} noite {{range}} · avaliação média {{rating}}',
    usuallyRated_other:
      'Costuma dormir por volta das {{time}} · {{count}} noites {{range}} · avaliação média {{rating}}',
    keyLabel:
      'Cada barra vai da hora de dormir até acordar, mais clara para {{low}} e mais cheia para {{high}}; noites só com contorno não foram avaliadas.',
    notRated: 'Sem avaliação',
    logANight: '+ Registrar uma noite',
  },
  notes: {
    title: 'Notas',
    days_one: '{{count}} dia',
    days_other: '{{count}} dias',
    withNote: 'com nota {{range}}',
    noneInRange: 'Nenhuma nota neste período ainda. Adicione uma em Hoje.',
    none: 'Nenhuma nota ainda. Escreva uma em Hoje: como seu corpo está, o que atrapalhou, o que valer a pena lembrar.',
    tapNote:
      'Toque em uma nota para ver ao lado os passos e a comida daquele dia.',
  },
};
