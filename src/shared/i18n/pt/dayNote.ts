import type { dayNote as en } from '../en/dayNote';
import type { Messages } from '../messages';

export const dayNote: Messages<typeof en> = {
  dayNoteField: {
    energyAchesSleepAnything: 'Energia, dores, sono, tudo o que marcou o dia…',
    noteAboutYourDay: 'Nota sobre o seu dia',
    charactersLeft_one: '{{count}} caractere restante',
    charactersLeft_other: '{{count}} caracteres restantes',
  },
  dayNote: {
    canNoLongerBe:
      '{{dayLabel}}: a nota não pode mais ser alterada. Copie o texto se quiser guardá-lo.',
    removeThisNote: 'Remover esta nota?',
    sNoteWillBe: '{{dayLabel}}: a nota será apagada.',
    note: 'Nota',
    howIsYourBody: 'Como está o seu corpo hoje?',
    howWasYourBody: 'Como estava o seu corpo?',
    removeSNote: 'Remover a nota de {{dayLabel}}',
  },
};
