import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, Icon, IconBadge, Row } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { clockTime } from '@shared/utils/date';
import { useDigestion } from '@/domain/digestion/DigestionContext';
import {
  minutesOf,
  ratingWord,
} from '@/domain/digestion/models/digestionEntry';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { digestionIcon } from '@shared/models/digestionIcons';
import { t } from '@shared/i18n/i18n';
import { AddRow } from '../AddRow/AddRow';

/** The viewed day's digestion under the meals, while it's tracked. Read-only days show only what was logged. */
export function DigestionSection() {
  const { colors } = useTheme();
  const navigation = useRootNavigation();
  const { editable } = useViewedDay();
  const { enabled, onDay } = useDigestion();

  if (!enabled || (!editable && !onDay.length)) return null;

  return (
    <>
      <GroupLabel>{t('food.digestion.digestion')}</GroupLabel>
      <Group>
        {onDay.map((e) => (
          <Row
            key={e.id}
            title={ratingWord(e.rating)}
            sub={t('food.digestion.ratedAt', {
              rating: e.rating,
              time: clockTime(minutesOf(e.loggedAt)),
            })}
            icon={
              <IconBadge bg={colors.glacierTint}>
                <Icon
                  name={digestionIcon(e.rating)}
                  size={16}
                  color={colors.glacierDeep}
                />
              </IconBadge>
            }
            chevron={editable}
            onPress={
              editable
                ? () => navigation.navigate('DigestionCheckIn', { id: e.id })
                : undefined
            }
          />
        ))}
        {editable && onDay.length > 0 && (
          <AddRow
            label={t('food.digestion.logAnother')}
            onPress={() => navigation.navigate('DigestionCheckIn')}
          />
        )}
        {editable && onDay.length === 0 && (
          <Row
            title={t('food.digestion.howDidItGo')}
            sub={t('food.digestion.stormyToSunny')}
            icon={
              <IconBadge bg={colors.glacierTint}>
                <Icon
                  name='weather-partly-cloudy'
                  size={16}
                  color={colors.glacierDeep}
                />
              </IconBadge>
            }
            chevron
            onPress={() => navigation.navigate('DigestionCheckIn')}
          />
        )}
      </Group>
    </>
  );
}
