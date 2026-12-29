import type { trends as en } from '../en/trends';
import type { Messages } from '../messages';

export const trends: Messages<typeof en> = {
  title: 'Tendencias',
  noise: 'Los promedios suavizan las variaciones de un día a otro.',
  noiseWithWeight:
    'Los promedios suavizan las variaciones de un día a otro. Los cambios de peso de un solo día son sobre todo agua y rara vez significan algo.',
  dailyAverage: 'promedio diario {{range}}',
  lastDays: 'Últimos {{days}} días',
  lastSixMonths: 'Últimos 6 meses',

  range: {
    tab: { week: 'Semana', month: 'Mes', sixMonths: '6 meses', all: 'Todo' },
    inWords: {
      week: 'en los últimos 7 días',
      month: 'en los últimos 30 días',
      sixMonths: 'en los últimos 6 meses',
    },
  },

  legend: {
    goal: 'meta',
    note: 'nota',
    trend: 'tendencia',
    dailyRange: 'rango diario',
  },
  day: {
    goal: 'meta cumplida',
    partial: 'parcial',
    rest: 'descanso',
    frozen: 'protector',
    unwell: 'malestar',
    none: 'sin pasos',
  },
  tappedDay: {
    goal: 'meta cumplida',
    partial: 'parcial',
    rest: 'día de descanso',
    frozen: 'cubierto por un protector de racha',
    unwell: 'día de malestar',
    none: 'sin pasos',
  },

  consistency: {
    title: 'Constancia',
    longestStreak_one:
      'Tu racha más larga en este período es de {{count}} día.',
    longestStreak_other:
      'Tu racha más larga en este período es de {{count}} días.',
  },

  steps: {
    title: 'Pasos',
    value: '{{steps}} pasos',
    valueADay: '{{steps}} pasos al día',
    readingOff:
      'La lectura de pasos está desactivada. Actívala en Ajustes → Datos de salud para ver esto.',
    connect:
      'Conecta los datos de pasos en Ajustes → Datos de salud para ver esto.',
    unavailable: 'No se pueden leer los pasos en este teléfono.',
    goalDays: 'días de meta',
    restDays: 'días de descanso',
    unwellDays: 'días de malestar',
    longestStreak: 'racha más larga',
    strongest: '{{steps}} pasos — tu día más activo',
    quietest: '{{steps}} pasos — tu día más tranquilo',
    note: 'Estos patrones son solo información: sirven para planear, no para exigirte más en un día tranquilo.',
  },

  weight: {
    title: 'Peso',
    trend: 'Tendencia',
    trendLastMonth: 'Tendencia · último mes',
    trendWithGoal: 'Tendencia · meta {{goal}}',
    fromGoal: 'a {{amount}} de la meta',
    point: 'tendencia {{weight}}',
    noChange: 'Sin cambios',
    band: 'La franja sombreada muestra una variación típica de un día a otro: fluctuación normal, no un cambio.',
    bandWidth:
      'La franja sombreada muestra una variación típica de un día a otro, de unos {{width}}. Es fluctuación normal, no un cambio.',
    emptyTitle: 'Aún no hay suficientes pesajes aquí',
    emptyLongerRange:
      'Registra al menos dos pesajes en este rango para ver una tendencia. Prueba un rango más largo.',
    emptyLogMore:
      'Registra al menos dos pesajes en este rango para ver una tendencia. Así Tern puede trazar una línea que filtra las variaciones diarias.',
    entries: 'Registros',
    noEntries: 'Aún no hay registros',
    logFirst: 'Registra tu primer peso desde Hoy',
    note: 'El peso cambia por muchas razones: el sueño, la sal, la hidratación, la hora del día. Lo que vale la pena mirar es la línea de tendencia.',
  },

  food: {
    calories: 'Calorías',
    macros: 'Macros',
    protein: 'proteína',
    carbs: 'carbohidratos',
    fat: 'grasa',
    average: 'promedio diario · últimos {{days}} días',
    none: 'aún no hay comida registrada',
    target: 'meta {{calories}}',
  },

  energy: {
    title: 'Estimación de energía',
    perDay: '{{calories}} al día',
    likely: 'lo que parece que gastas · probablemente entre {{low}} y {{high}}',
    learning:
      'aún aprendiendo: necesita {{days}} días registrados y {{weighIns}} pesajes',
    chart:
      'Gasto de energía estimado, su rango probable y consumo registrado promedio',
    band: 'La banda sombreada es el rango probable. Lo que se mueve dentro de ella puede no ser un cambio real.',
    pointUse: 'gasto {{calories}}',
    pointLogged: 'registrado {{calories}}',
    legendUse: 'lo que parece que gastas',
    legendLogged: 'consumo registrado',
  },

  movement: {
    title: 'Minutos activos',
    minutes: '{{minutes}} min',
    minutesInAll: '{{minutes}} min en total',
    distanceInAll: '{{distance}} en total',
    none: 'aún no hay movimiento registrado',
    average: 'al día en promedio {{range}} · día de meta con {{goal}} min',
  },

  loadFailed: {
    couldntLoad: 'No se pudo cargar',
    tryAgain: 'Intentar de nuevo',
  },

  water: {
    title: 'Agua',
    valueADay: '{{amount}} al día',
    none: 'aún no hay agua registrada',
    average: 'promedio diario {{range}} · meta {{goal}}',
  },

  mood: {
    title: 'Ánimo y estrés',
    none: 'Aún no hay registros de ánimo en este rango.',
    average: 'promedio {{range}} · de 10',
    figure: { mood: 'Ánimo {{score}}', stress: 'Estrés {{score}}' },
    point: { mood: 'ánimo {{score}}', stress: 'estrés {{score}}' },
  },

  digestion: {
    title: 'Digestión',
    none: 'Aún no hay registros en este rango.',
    average_one: 'promedio de {{rating}} de 5 {{range}} · {{count}} registro',
    average_other:
      'promedio de {{rating}} de 5 {{range}} · {{count}} registros',
    nothing: 'sin registros',
    point: 'valorada {{rating}}',
    fiberADay: '{{fiber}} de fibra al día en los últimos {{days}} días.',
  },
  sleep: {
    mood: 'En {{nights}} noches con registro de ánimo, tu ánimo promedió {{short}} tras dormir menos de 6 h y {{longer}} tras noches más largas.',
    nightlyAverage: 'promedio por noche {{range}}',
    nightlyAverageRated:
      'promedio por noche {{range}} · calificación {{rating}}',
    tip: '{{date}} · de {{from}} a {{to}}',
    tipRated: '{{date}} · de {{from}} a {{to}} · {{word}}',
    title: 'Sueño',
    keyLabel:
      'Cada barra es lo que duró la noche, más clara para {{low}} y más llena para {{high}}; las noches solo con borde no tienen calificación.',
    notRated: 'Sin calificar',
  },
  notes: {
    title: 'Notas',
    days_one: '{{count}} día',
    days_other: '{{count}} días',
    withNote: 'con una nota {{range}}',
    noneInRange: 'Aún no hay notas en este rango. Agrega una desde Hoy.',
    none: 'Aún no hay notas. Escribe una desde Hoy: cómo se siente tu cuerpo, qué te lo puso difícil, cualquier cosa que quieras recordar.',
    tapNote:
      'Toca una nota para ver los pasos y la comida de ese día junto a ella.',
  },
};
