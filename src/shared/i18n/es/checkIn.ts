import type { checkIn as en } from '../en/checkIn';
import type { Messages } from '../messages';

export const checkIn: Messages<typeof en> = {
  checkIn: {
    mood: 'Ánimo',
    n1IsVeryLow: '1 es muy bajo, 10 es excelente.',
    stress: 'Estrés',
    n1IsCalm10: '1 es calma, 10 es mucho estrés.',
    checkIn: 'Registro de ánimo',
    next: 'Siguiente',
    notSet: '{{label}}, sin definir',
    outOf: '{{label}}: {{score}} de {{max}}',
    scaleTapASegment: '{{label}}: escala, toca un segmento para elegir',
    setTo: 'Poner {{label}} en {{score}}',
    raiseBy1: 'Subir {{label}} en 1',
    lowerBy1: 'Bajar {{label}} en 1',
    thereAreNoRight:
      '{{hint}} No hay respuestas correctas. Tern solo te muestra el patrón con el tiempo.',
    thisWeek: 'Esta semana',
    n7DayAverage: 'Promedio de 7 días',
    details: 'Detalles',
    date: 'Fecha',
    notSet2: 'Sin definir',
    removeSCheckIn: 'Quitar el registro de ánimo ({{dayLabel}})',
  },
  noteField: {
    whereYouWereWho: 'Dónde estabas, con quién, cómo sabía…',
    noteAboutThisMeal: 'Nota sobre esta comida',
    optional: 'Opcional',
    charactersLeft: 'Quedan {{left}} caracteres',
  },
  digestion: {
    title: 'Digestión',
    howDidItGo: '¿Cómo fue?',
    whatThisIs: 'Tu última deposición, de tormenta a sol. Registra cada una.',
    pickOne: 'Toca cómo fue',
    rating: 'Cómo fue',
    onlyForYou:
      'Solo tú lo ves. No se puntúa ni se premia: está aquí para mirarlo junto a lo que comiste.',
    remove: 'Quitar este registro',
  },
  mealCheckIn: {
    yourSnack: 'snack',
    howWasIt: '¿Qué tal estuvo?',
    howWas: '¿Qué tal estuvo tu {{words}}?',
    howFullAreYou: '¿Qué tanto te llenó?',
    fullness: 'Saciedad',
    howDoYouFeel: '¿Cómo te sientes?',
    feeling: 'Sensación',
    noteOptional: 'Nota (opcional)',
    thereAreNoRight:
      'No hay respuestas correctas. Tern solo te muestra cómo te suelen caer las comidas con el tiempo.',
    removeThisNote: 'Quitar esta nota',
  },
};
