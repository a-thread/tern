import type { checkIn as en } from '../en/checkIn';
import type { Messages } from '../messages';

export const checkIn: Messages<typeof en> = {
  checkIn: {
    mood: 'Humor',
    n1IsVeryLow: '1 é muito baixo, 10 é ótimo.',
    stress: 'Estresse',
    n1IsCalm10: '1 é calma, 10 é muito alto.',
    checkIn: 'Registrar',
    next: 'Próximo',
    notSet: '{{label}}, sem valor',
    outOf: '{{label}} {{score}} de {{max}}',
    scaleTapASegment: 'Escala de {{label}}, toque em um trecho para definir',
    setTo: 'Definir {{label}} como {{score}}',
    raiseBy1: 'Aumentar {{label}} em 1',
    lowerBy1: 'Diminuir {{label}} em 1',
    thereAreNoRight:
      '{{hint}} Não existe resposta certa. O Tern só mostra o padrão ao longo do tempo.',
    thisWeek: 'Esta semana',
    n7DayAverage: 'Média de 7 dias',
    details: 'Detalhes',
    date: 'Data',
    notSet2: 'Sem valor',
    removeSCheckIn: 'Remover o registro de humor de {{dayLabel}}',
  },
  noteField: {
    whereYouWereWho: 'Onde você estava, com quem, como estava o sabor…',
    noteAboutThisMeal: 'Nota sobre esta refeição',
    optional: 'Opcional',
    charactersLeft: '{{left}} caracteres restantes',
  },
  mealCheckIn: {
    yourSnack: 'seu lanche',
    howWasIt: 'Como foi?',
    howWas: 'Como foi o {{words}}?',
    howFullAreYou: 'Quanta saciedade você sente?',
    fullness: 'Saciedade',
    howDoYouFeel: 'Como você se sente?',
    feeling: 'Sensação',
    noteOptional: 'Nota (opcional)',
    thereAreNoRight:
      'Não existe resposta certa. O Tern só mostra, ao longo do tempo, como você costuma se sentir com as refeições.',
    removeThisNote: 'Remover esta nota',
  },
};
