import React from 'react';
import type { HostInstance } from 'react-native';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useMovement } from '@/domain/movement/MovementContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';
import { restDetail } from '../../models/restDetail';
import { RestScene } from '../RestScene/RestScene';
import { IceBackdrop } from './components/IceBackdrop/IceBackdrop';
import type { FrozenDay } from '../../hooks/useFrozenDay';

/** In place of the sky card on a day a streak freeze covered. */
export function FrozenDayHero({
  heroRef,
  frozen,
}: {
  heroRef: React.RefObject<HostInstance | null>;
  frozen: FrozenDay;
}) {
  const { editable } = useViewedDay();
  const { stepsReadable } = useActivity();
  const movement = useMovement();
  const navigation = useRootNavigation();
  const { record } = frozen;

  return (
    <RestScene
      heroRef={heroRef}
      entrance={frozen.entrance}
      leaving={frozen.leaving}
      onLeft={frozen.finishLeaving}
      Backdrop={IceBackdrop}
      icon='snowflake'
      title={t('today.frozenDayHero.frozenDay')}
      line={t('today.frozenDayHero.lighterDay')}
      detail={restDetail(record && stepsReadable ? record.steps : null, 0)}
      // Yesterday can still be moved to a goal day, and this card replaces the usual button.
      {...(record && editable && !frozen.leaving && movement.enabled
        ? {
            note: t('today.frozenDayHero.stillEditable'),
            noteLink: {
              label: t('today.stepsHero.logMovement'),
              onPress: () =>
                navigation.navigate('LogMovement', { day: record.day }),
            },
          }
        : {})}
    />
  );
}
