import type { logWeight as en } from '../en/logWeight';
import type { Messages } from '../messages';

export const logWeight: Messages<typeof en> = {
  logWeight: {
    editWeight: 'Editar peso',
    logWeight: 'Registrar peso',
    weight: 'Peso',
    add: 'Adicionar {{amount}} {{weightLabel}}',
    subtract: 'Subtrair {{amount}} {{weightLabel}}',
    dayToDayChanges:
      'As mudanças de um dia para o outro são quase todas água. Por isso o Tern mostra uma tendência suavizada.',
    skipWeighingIn: 'Pular a pesagem de {{dayWord}}',
    skip: '{{dayWord}} sem pesagem',
    thisWeek: 'Esta semana',
    n7DayAverage: 'Média de 7 dias',
    details: 'Detalhes',
    date: 'Data',
    units: 'Unidades',
    pounds: 'Libras',
    kilograms: 'Quilos',
  },
};
